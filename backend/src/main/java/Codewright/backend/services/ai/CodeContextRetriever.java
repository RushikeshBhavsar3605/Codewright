package Codewright.backend.services.ai;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import Codewright.backend.dto.CitationDto;
import Codewright.backend.repository.VectorChunkRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class CodeContextRetriever {
    private static final String NO_MATCHES = "(no matching code chunks found)";

    private final VectorStore vectorStore;
    private final VectorChunkRepository vectorChunkRepository;
    private final CitationMapper citationMapper;

    @Value("${app.rag.file-expansion-distance-margin:0.08}")
    private double fileExpansionDistanceMargin;

    @Value("${app.rag.max-expanded-files:3}")
    private int maxExpandedFiles;

    @Value("${app.rag.max-context-chars:30000}")
    private int maxContextChars;

    @Value("${app.rag.neighbor-chunks:1}")
    private int neighborChunks;

    public RetrievedContext retrieve(UUID repositoryId, String question) {
        var filter = new FilterExpressionBuilder()
                .eq(RagSettings.METADATA_REPO_ID, repositoryId.toString())
                .build();

        var search = SearchRequest.builder()
                .query(question)
                .topK(RagSettings.TOP_K_CHUNKS)
                .filterExpression(filter)
                .build();

        List<Document> retrievedDocuments = vectorStore.similaritySearch(search);

        if (retrievedDocuments == null || retrievedDocuments.isEmpty()) {
            return emptyContext();
        }

        List<FileCandidate> candidates = identifyRelevantFiles(retrievedDocuments);

        if (candidates.isEmpty()) {
            return buildRetrievedContext(
                    limitToContextBudget(retrievedDocuments));
        }

        List<String> selectedFilePaths = candidates.stream()
                .map(FileCandidate::filePath)
                .toList();

        List<Document> expandedDocuments = vectorChunkRepository.findByRepositoryAndFilePaths(
                repositoryId,
                selectedFilePaths);

        List<Document> contextDocuments = selectContextDocuments(
                candidates,
                retrievedDocuments,
                expandedDocuments);

        if (contextDocuments.isEmpty()) {
            contextDocuments = limitToContextBudget(retrievedDocuments);
        }

        log.info(
                "RAG retrieval: {} initial chunks, {} selected files, "
                        + "{} expanded chunks, {} context chunks",
                retrievedDocuments.size(),
                candidates.size(),
                expandedDocuments.size(),
                contextDocuments.size());

        return buildRetrievedContext(contextDocuments);
    }

    private List<FileCandidate> identifyRelevantFiles(
            List<Document> documents) {
        Map<String, CandidateAccumulator> grouped = new LinkedHashMap<>();

        for (int i = 0; i < documents.size(); i++) {
            Document document = documents.get(i);
            Map<String, Object> metadata = document.getMetadata();

            String filePath = stringValue(
                    metadata.get(RagSettings.METADATA_FILE_PATH));

            if (filePath == null || filePath.isBlank()) {
                continue;
            }

            double distance = extractDistance(metadata, i);

            Integer chunkIndex = extractChunkIndex(metadata);

            grouped.computeIfAbsent(
                    filePath,
                    CandidateAccumulator::new)
                    .add(distance, chunkIndex);
        }

        if (grouped.isEmpty()) {
            return List.of();
        }

        List<FileCandidate> rankedFiles = grouped.values().stream()
                .map(CandidateAccumulator::toCandidate)
                .sorted(Comparator.comparingDouble(
                        FileCandidate::bestDistance))
                .toList();

        // Only expand files sufficiently close to
        // the best matching file's vector distance.
        double bestDistance = rankedFiles.getFirst().bestDistance();

        double maxDistance = bestDistance
                + Math.max(0.0, fileExpansionDistanceMargin);

        return rankedFiles.stream()
                .filter(candidate -> candidate.bestDistance() <= maxDistance)
                .limit(Math.max(1, maxExpandedFiles))
                .toList();
    }

    private List<Document> selectContextDocuments(
            List<FileCandidate> candidates,
            List<Document> retrievedDocuments,
            List<Document> expandedDocuments) {
        Map<String, List<Document>> expandedByFile = groupByFilePath(expandedDocuments);

        Map<String, List<Document>> retrievedByFile = groupByFilePath(retrievedDocuments);

        List<Document> selected = new ArrayList<>();

        int remainingChars = Math.max(1, maxContextChars);

        for (FileCandidate candidate : candidates) {

            String filePath = candidate.filePath();

            List<Document> fullFileChunks = expandedByFile.getOrDefault(
                    filePath,
                    List.of());

            // Fall back to initial search results if expansion returned nothing.
            if (fullFileChunks.isEmpty()) {
                fullFileChunks = retrievedByFile.getOrDefault(
                        filePath,
                        List.of());
            }

            if (fullFileChunks.isEmpty()) {
                continue;
            }

            List<Document> chunksToInclude;

            // Include the entire file when it fits the remaining context budget.
            if (totalCharacters(fullFileChunks) <= remainingChars) {
                chunksToInclude = fullFileChunks;
            } else {
                // For large files, include retrieved chunks and their neighbors.
                chunksToInclude = selectNeighborChunks(
                        fullFileChunks,
                        retrievedByFile.getOrDefault(filePath, List.of()),
                        candidate.matchedChunkIndices());
            }

            for (Document document : chunksToInclude) {
                String content = document.getText();

                if (content == null || content.isEmpty()) {
                    continue;
                }

                int cost = content.length() + 1;

                if (cost > remainingChars) {
                    continue;
                }

                selected.add(document);
                remainingChars -= cost;
            }

            if (remainingChars <= 0) {
                break;
            }
        }

        return selected;
    }

    private List<Document> selectNeighborChunks(
            List<Document> allChunks,
            List<Document> matchedChunks,
            Set<Integer> matchedChunkIndices) {
        if (matchedChunks.isEmpty()) {
            return List.of();
        }

        Set<Integer> targetIndices = new HashSet<>();

        for (Integer matchedIndex : matchedChunkIndices) {
            for (int offset = -Math.max(0, neighborChunks); offset <= Math.max(0, neighborChunks); offset++) {

                targetIndices.add(matchedIndex + offset);
            }
        }

        if (targetIndices.isEmpty()) {
            return matchedChunks;
        }

        List<Document> neighbors = allChunks.stream()
                .filter(document -> {
                    Integer index = extractChunkIndex(document.getMetadata());
                    return index != null && targetIndices.contains(index);
                })
                .toList();

        return neighbors.isEmpty() ? matchedChunks : neighbors;
    }

    private static Map<String, List<Document>> groupByFilePath(
            List<Document> documents) {
        Map<String, List<Document>> grouped = new LinkedHashMap<>();

        for (Document document : documents) {
            String filePath = stringValue(
                    document.getMetadata().get(
                            RagSettings.METADATA_FILE_PATH));

            if (filePath == null || filePath.isBlank()) {
                continue;
            }

            grouped.computeIfAbsent(filePath, ignored -> new ArrayList<>())
                    .add(document);
        }

        return grouped;
    }

    private List<Document> limitToContextBudget(List<Document> documents) {
        List<Document> selected = new ArrayList<>();

        int remainingChars = Math.max(1, maxContextChars);

        for (Document document : documents) {
            String content = document.getText();

            if (content == null || content.isEmpty()) {
                continue;
            }

            int cost = content.length() + 1;

            if (cost > remainingChars) {
                continue;
            }

            selected.add(document);
            remainingChars -= cost;

            if (remainingChars <= 0) {
                break;
            }
        }

        return selected;
    }

    private RetrievedContext buildRetrievedContext(
            List<Document> documents) {
        if (documents.isEmpty()) {
            return emptyContext();
        }

        List<CitationDto> citations = documents.stream()
                .map(citationMapper::fromDocument)
                .distinct()
                .toList();

        String contextText = buildContextText(documents);

        if (contextText.isBlank()) {
            contextText = NO_MATCHES;
        }

        return new RetrievedContext(citations, contextText);
    }

    private static String buildContextText(List<Document> documents) {
        StringBuilder context = new StringBuilder();

        String previousFilePath = null;

        for (Document document : documents) {

            String filePath = stringValue(
                    document.getMetadata().get(
                            RagSettings.METADATA_FILE_PATH));

            if (filePath == null) {
                filePath = "unknown";
            }

            if (!filePath.equals(previousFilePath)) {
                if (!context.isEmpty()) {
                    context.append("\n");
                }

                context.append("\n===== FILE: ")
                        .append(filePath)
                        .append(" =====\n");

                previousFilePath = filePath;
            }

            String content = document.getText();

            if (content != null) {
                context.append(content);

                if (!content.endsWith("\n")) {
                    context.append("\n");
                }
            }
        }

        return context.toString();
    }

    private static int totalCharacters(List<Document> documents) {
        return documents.stream()
                .mapToInt(document -> {
                    String text = document.getText();
                    return text == null ? 0 : text.length() + 1;
                })
                .sum();
    }

    private static double extractDistance(
            Map<String, Object> metadata,
            int retrievalRank) {
        Object value = metadata.get(RagSettings.METADATA_DISTANCE);

        if (value instanceof Number number) {
            return number.doubleValue();
        }

        if (value != null) {
            try {
                return Double.parseDouble(String.valueOf(value));
            } catch (NumberFormatException ignored) {
                // Fall back to the original retrieval ordering.
            }
        }

        return retrievalRank;
    }

    private static Integer extractChunkIndex(
            Map<String, Object> metadata) {
        Object value = metadata.get(RagSettings.METADATA_CHUNK_INDEX);

        if (value == null) {
            value = metadata.get(
                    RagSettings.METADATA_CHUNK_INDEX_SNAKE_CASE);
        }

        if (value instanceof Number number) {
            return number.intValue();
        }

        if (value != null) {
            try {
                return Integer.parseInt(String.valueOf(value));
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        return null;
    }

    private static String stringValue(Object value) {
        return value == null ? null : String.valueOf(value);
    }

    private static RetrievedContext emptyContext() {
        return new RetrievedContext(List.of(), NO_MATCHES);
    }

    private record FileCandidate(
            String filePath,
            double bestDistance,
            Set<Integer> matchedChunkIndices) {
    }

    private static final class CandidateAccumulator {
        private final String filePath;
        private final Set<Integer> matchedChunkIndices = new LinkedHashSet<>();
        private double bestDistance = Double.POSITIVE_INFINITY;

        private CandidateAccumulator(String filePath) {
            this.filePath = filePath;
        }

        private void add(double distance, Integer chunkIndex) {
            bestDistance = Math.min(bestDistance, distance);

            if (chunkIndex != null) {
                matchedChunkIndices.add(chunkIndex);
            }
        }

        private FileCandidate toCandidate() {
            return new FileCandidate(
                    filePath,
                    bestDistance,
                    Set.copyOf(matchedChunkIndices));
        }
    }
}
