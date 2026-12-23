package Codewright.backend.services.indexing;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import Codewright.backend.entity.IndexStatus;
import Codewright.backend.entity.Repository;
import Codewright.backend.exceptions.BadRequestException;
import Codewright.backend.exceptions.NotFoundException;
import Codewright.backend.repository.RepositoryRepository;
import Codewright.backend.services.UserService;
import Codewright.backend.services.ai.RagSettings;
import Codewright.backend.services.github.GitHubRateLimiter;
import Codewright.backend.services.github.GithubApiClient;
import jakarta.annotation.PostConstruct;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class IndexingService {
    private static final int PROGRESS_EVERY_N_FILES = 5;

    private final RepositoryRepository repositoryRepository;
    private final UserService userService;
    private final GithubApiClient gitHubApiClient;
    private final CodeFileFilter fileFilter;
    private final CodeChunker codeChunker;
    private final GitHubRateLimiter rateLimiter;
    private final VectorStore vectorStore;
    private final DatabaseStorageMonitor storageMonitor;

    @Value("${app.indexing.max-repository-bytes:52428800}")
    private long maxRepositoryBytes;

    @Value("${app.indexing.max-file-bytes:102400}")
    private long maxFileBytes;

    @Value("${app.indexing.max-eligible-files:5000}")
    private int maxEligibleFiles;

    @Value("${app.indexing.max-chunks-per-repository:20000}")
    private int maxChunksPerRepository;

    @Value("${app.indexing.embedding-batch-size:32}")
    private int embeddingBatchSize;

    @Value("${app.indexing.interrupted-after-hours:2}")
    private long interruptedAfterHours;

    @PostConstruct
    void validateLimits() {
        if (maxRepositoryBytes <= 0 || maxFileBytes <= 0 || maxEligibleFiles <= 0
                || maxChunksPerRepository <= 0 || embeddingBatchSize <= 0 || interruptedAfterHours <= 0) {
            throw new IllegalArgumentException("All app.indexing limits must be positive");
        }
    }

    public Repository startIndexing(UUID repoId, UUID userId) {
        Repository repo = repositoryRepository.findByIdAndUserId(repoId, userId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        if (repo.getIndexStatus() == IndexStatus.INDEXING) {
            throw new BadRequestException("Repository is already being indexed");
        }

        storageMonitor.ensureCapacity(List.of());
        repo.setIndexStatus(IndexStatus.INDEXING);
        repo.setFilesProcessed(0);
        repo.setFilesTotal(0);
        repo.setErrorMessage(null);
        repo.setUpdatedAt(Instant.now());
        return repositoryRepository.save(repo);
    }

    @Async("indexingExecutor")
    public void indexAsync(UUID repoId, UUID userId) {
        try {
            doIndex(repoId, userId);
        } catch (Exception ex) {
            log.error("Indexing failed for repo {}", repoId, ex);
            markFailed(repoId, ex.getMessage(), false);
        }
    }

    private void doIndex(UUID repoId, UUID userId) throws Exception {
        Repository repo = repositoryRepository.findById(repoId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));
        String token = userService.decryptAccessToken(userService.requiredById(userId));

        Map<String, Object> tree = gitHubApiClient.getRepoTree(
                token, repo.getOwner(), repo.getName(), repo.getDefaultBranch());
        List<String> filePaths = listIndexableFiles(tree);

        boolean vectorsMayNeedCleanup = false;
        try {
            vectorsMayNeedCleanup = true;
            deleteExistingVectors(repoId.toString());
            updateProgress(repoId, filePaths.size(), 0, 0, IndexStatus.INDEXING, null);

            List<Document> batch = new ArrayList<>(embeddingBatchSize);
            int processed = 0;
            int totalChunks = 0;

            for (String path : filePaths) {
                String content;
                try {
                    content = gitHubApiClient.getFileContent(
                            token, repo.getOwner(), repo.getName(), path);
                } catch (Exception ex) {
                    log.warn("Skipping file {} in {}: {}", path, repo.getFullName(), ex.getMessage());
                    content = null;
                }

                if (content != null) {
                    long actualSize = content.getBytes(StandardCharsets.UTF_8).length;
                    if (actualSize > maxFileBytes) {
                        log.warn("Skipping file {} in {}: content exceeds {} bytes",
                                path, repo.getFullName(), maxFileBytes);
                    } else {
                        List<Document> chunks = codeChunker.chunkFile(repoId.toString(), path, content);
                        if (chunks.size() > maxChunksPerRepository - totalChunks) {
                            throw new IllegalStateException(
                                    "Repository exceeds the configured chunk limit of "
                                            + maxChunksPerRepository);
                        }
                        totalChunks += chunks.size();
                        for (Document chunk : chunks) {
                            batch.add(chunk);
                            if (batch.size() == embeddingBatchSize) {
                                writeBatch(batch);
                                batch.clear();
                            }
                        }
                    }
                }

                processed++;
                if (processed % PROGRESS_EVERY_N_FILES == 0 || processed == filePaths.size()) {
                    updateProgress(
                            repoId, filePaths.size(), processed, totalChunks, IndexStatus.INDEXING, null);
                }
                rateLimiter.pause();
            }

            if (!batch.isEmpty()) {
                writeBatch(batch);
            }

            markReady(repoId, filePaths.size(), processed, totalChunks, repo.getFullName());
        } catch (Exception ex) {
            if (vectorsMayNeedCleanup) {
                try {
                    deleteExistingVectors(repoId.toString());
                    markFailed(repoId, ex.getMessage(), true);
                } catch (Exception cleanupException) {
                    ex.addSuppressed(cleanupException);
                    log.error("Could not clean up partial vectors for repo {}", repoId, cleanupException);
                    throw new IllegalStateException(
                            "Indexing failed and partial vectors could not be fully removed", ex);
                }
                return;
            }
            throw ex;
        }
    }

    private void writeBatch(List<Document> batch) {
        storageMonitor.ensureCapacity(batch);
        vectorStore.add(List.copyOf(batch));
    }

    @SuppressWarnings("unchecked")
    List<String> listIndexableFiles(Map<String, Object> tree) {
        if (tree == null || tree.get("tree") == null) {
            throw new IllegalStateException("GitHub did not return a repository tree");
        }
        if (Boolean.TRUE.equals(tree.get("truncated"))) {
            throw new IllegalStateException("Repository tree is truncated; refusing incomplete indexing");
        }

        Object rawEntries = tree.get("tree");
        if (!(rawEntries instanceof List<?> rawList)) {
            throw new IllegalStateException("GitHub returned an invalid repository tree");
        }
        List<Map<String, Object>> entries = (List<Map<String, Object>>) rawList;
        long repositoryBytes = 0;
        List<String> indexableFiles = new ArrayList<>();

        for (Map<String, Object> entry : entries) {
            if (!"blob".equals(String.valueOf(entry.get("type")))) {
                continue;
            }
            if (!(entry.get("size") instanceof Number sizeValue) || sizeValue.longValue() < 0) {
                throw new IllegalStateException("Repository tree contains a file with an invalid size");
            }
            repositoryBytes = Math.addExact(repositoryBytes, sizeValue.longValue());
            if (repositoryBytes > maxRepositoryBytes) {
                throw new IllegalStateException(
                        "Repository exceeds the configured size limit of " + maxRepositoryBytes + " bytes");
            }

            String path = String.valueOf(entry.get("path"));
            if (fileFilter.isEligible(path, sizeValue.longValue(), maxFileBytes)) {
                indexableFiles.add(path);
                if (indexableFiles.size() > maxEligibleFiles) {
                    throw new IllegalStateException(
                            "Repository exceeds the configured eligible-file limit of " + maxEligibleFiles);
                }
            }
        }
        return List.copyOf(indexableFiles);
    }

    private void deleteExistingVectors(String repoId) {
        var filter = new FilterExpressionBuilder().eq(RagSettings.METADATA_REPO_ID, repoId).build();
        vectorStore.delete(filter);
    }

    @Transactional
    protected void updateProgress(
            UUID repoId,
            int total,
            int processed,
            int chunks,
            IndexStatus status,
            String error) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            repo.setFilesTotal(total);
            repo.setFilesProcessed(processed);
            repo.setChunkCount(chunks);
            repo.setIndexStatus(status);
            repo.setErrorMessage(error);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
    }

    @Transactional
    protected void markReady(UUID repoId, int totalFiles, int processedFiles, int totalChunks, String fullName) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            repo.setIndexStatus(IndexStatus.READY);
            repo.setFilesTotal(totalFiles);
            repo.setFilesProcessed(processedFiles);
            repo.setChunkCount(totalChunks);
            repo.setIndexedAt(Instant.now());
            repo.setErrorMessage(null);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
        log.info("Indexed {} files ({} chunks) for {}", processedFiles, totalChunks, fullName);
    }

    @Transactional
    public void markFailed(UUID repoId, String message) {
        markFailed(repoId, message, false);
    }

    @Transactional
    protected void markFailed(UUID repoId, String message, boolean vectorsDeleted) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            repo.setIndexStatus(IndexStatus.FAILED);
            if (vectorsDeleted) {
                repo.setChunkCount(0);
            }
            repo.setErrorMessage(message != null && message.length() > 2000
                    ? message.substring(0, 2000)
                    : message);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
    }

    @EventListener(ApplicationReadyEvent.class)
    public void recoverInterruptedIndexing() {
        Instant cutoff = Instant.now().minusSeconds(interruptedAfterHours * 60 * 60);
        List<Repository> interrupted = repositoryRepository
                .findByIndexStatusAndUpdatedAtBefore(IndexStatus.INDEXING, cutoff);

        for (Repository repo : interrupted) {
            String message = "Indexing was interrupted; partial vectors were removed during recovery";
            try {
                deleteExistingVectors(repo.getId().toString());
                markFailed(repo.getId(), message, true);
            } catch (Exception ex) {
                log.error("Could not recover interrupted indexing for repo {}", repo.getId(), ex);
                markFailed(repo.getId(), message + "; vector cleanup failed: " + ex.getMessage(), false);
            }
        }
    }
}
