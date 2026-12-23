package Codewright.backend.services.indexing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.test.util.ReflectionTestUtils;

import Codewright.backend.repository.RepositoryRepository;
import Codewright.backend.services.UserService;
import Codewright.backend.services.github.GitHubRateLimiter;
import Codewright.backend.services.github.GithubApiClient;
import Codewright.backend.services.indexing.CodeChunker;
import Codewright.backend.services.indexing.CodeFileFilter;
import Codewright.backend.services.indexing.DatabaseStorageMonitor;
import Codewright.backend.services.indexing.IndexingService;

class IndexingServiceLimitsTest {
    @Test
    void preservesExistingFileFilteringWhileListingEligibleFiles() {
        IndexingService service = service(100, 10);
        Map<String, Object> tree = Map.of("tree", List.of(
                blob("src/Main.java", 20),
                blob("node_modules/lib/index.js", 20),
                blob("package-lock.json", 20)));

        assertEquals(List.of("src/Main.java"), service.listIndexableFiles(tree));
    }

    @Test
    void rejectsTreesAboveRepositorySizeLimit() {
        IndexingService service = service(10, 10);
        Map<String, Object> tree = Map.of("tree", List.of(
                blob("src/Main.java", 6),
                blob("README.md", 5)));

        assertThrows(IllegalStateException.class, () -> service.listIndexableFiles(tree));
    }

    @Test
    void rejectsTreesAboveEligibleFileLimit() {
        IndexingService service = service(100, 1);
        Map<String, Object> tree = Map.of("tree", List.of(
                blob("src/Main.java", 10),
                blob("src/Utils.java", 10)));

        assertThrows(IllegalStateException.class, () -> service.listIndexableFiles(tree));
    }

    @Test
    void rejectsTruncatedTreesRatherThanIndexingAnIncompleteRepository() {
        IndexingService service = service(100, 10);
        Map<String, Object> tree = Map.of(
                "truncated", true,
                "tree", List.of(blob("src/Main.java", 10)));

        assertThrows(IllegalStateException.class, () -> service.listIndexableFiles(tree));
    }

    private static IndexingService service(long maxRepositoryBytes, int maxEligibleFiles) {
        IndexingService service = new IndexingService(
                mock(RepositoryRepository.class),
                mock(UserService.class),
                mock(GithubApiClient.class),
                new CodeFileFilter(),
                mock(CodeChunker.class),
                mock(GitHubRateLimiter.class),
                mock(VectorStore.class),
                mock(DatabaseStorageMonitor.class));
        ReflectionTestUtils.setField(service, "maxRepositoryBytes", maxRepositoryBytes);
        ReflectionTestUtils.setField(service, "maxFileBytes", 1024L);
        ReflectionTestUtils.setField(service, "maxEligibleFiles", maxEligibleFiles);
        return service;
    }

    private static Map<String, Object> blob(String path, int size) {
        return Map.of("type", "blob", "path", path, "size", size);
    }
}
