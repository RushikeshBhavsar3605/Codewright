package Codewright.backend.services.indexing;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.ai.document.Document;
import org.springframework.jdbc.core.JdbcTemplate;

import Codewright.backend.services.indexing.DatabaseStorageMonitor;

class DatabaseStorageMonitorTest {
    private static final String DATABASE_SIZE_SQL = "SELECT pg_database_size(current_database())";

    @Test
    void allowsBatchWithinStorageHeadroom() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        when(jdbcTemplate.queryForObject(DATABASE_SIZE_SQL, Long.class)).thenReturn(70_000L);
        DatabaseStorageMonitor monitor = new DatabaseStorageMonitor(jdbcTemplate, 100_000L, 0.8, 1);

        assertDoesNotThrow(() -> monitor.ensureCapacity(List.of(new Document("small chunk"))));
    }

    @Test
    void rejectsBatchThatWouldCrossStorageHeadroom() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        when(jdbcTemplate.queryForObject(DATABASE_SIZE_SQL, Long.class)).thenReturn(77_000L);
        DatabaseStorageMonitor monitor = new DatabaseStorageMonitor(jdbcTemplate, 100_000L, 0.8, 1);

        assertThrows(
                IllegalStateException.class,
                () -> monitor.ensureCapacity(List.of(new Document("small chunk"))));
    }

    @Test
    void rejectsIndexingWhenDatabaseIsAlreadyOverSafeUsage() {
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        when(jdbcTemplate.queryForObject(DATABASE_SIZE_SQL, Long.class)).thenReturn(81_000L);
        DatabaseStorageMonitor monitor = new DatabaseStorageMonitor(jdbcTemplate, 100_000L, 0.8, 1);

        assertThrows(IllegalStateException.class, () -> monitor.ensureCapacity(List.of()));
    }
}
