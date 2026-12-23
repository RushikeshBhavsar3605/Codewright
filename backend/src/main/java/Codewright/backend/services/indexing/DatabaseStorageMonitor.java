package Codewright.backend.services.indexing;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.ai.document.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class DatabaseStorageMonitor {
    private static final long ESTIMATED_ROW_OVERHEAD_BYTES = 4096;
    private static final long STORAGE_SAFETY_MULTIPLIER = 3;

    private final JdbcTemplate jdbcTemplate;
    private final long maximumDatabaseBytes;
    private final double maximumUsageRatio;
    private final int vectorDimensions;

    public DatabaseStorageMonitor(
            JdbcTemplate jdbcTemplate,
            @Value("${app.indexing.database-max-bytes:1073741824}") long maximumDatabaseBytes,
            @Value("${app.indexing.database-max-usage-ratio:0.8}") double maximumUsageRatio,
            @Value("${spring.ai.vectorstore.pgvector.dimensions:1536}") int vectorDimensions) {
        if (maximumDatabaseBytes <= 0) {
            throw new IllegalArgumentException("app.indexing.database-max-bytes must be positive");
        }
        if (maximumUsageRatio <= 0 || maximumUsageRatio > 1) {
            throw new IllegalArgumentException("app.indexing.database-max-usage-ratio must be between 0 and 1");
        }
        if (vectorDimensions <= 0) {
            throw new IllegalArgumentException("Vector dimensions must be positive");
        }
        this.jdbcTemplate = jdbcTemplate;
        this.maximumDatabaseBytes = maximumDatabaseBytes;
        this.maximumUsageRatio = maximumUsageRatio;
        this.vectorDimensions = vectorDimensions;
    }

    public void ensureCapacity(List<Document> documents) {
        long currentBytes = jdbcTemplate.queryForObject(
                "SELECT pg_database_size(current_database())",
                Long.class);
        if (currentBytes < 0) {
            throw new IllegalStateException("PostgreSQL returned an invalid database size");
        }

        long estimatedAdditionalBytes = estimateAdditionalBytes(documents);
        long safeCapacityBytes = (long) (maximumDatabaseBytes * maximumUsageRatio);
        if (currentBytes > safeCapacityBytes
                || estimatedAdditionalBytes > safeCapacityBytes - currentBytes) {
            log.warn(
                    "Indexing stopped: database usage {} bytes, estimated batch {} bytes, safe limit {} bytes",
                    currentBytes,
                    estimatedAdditionalBytes,
                    safeCapacityBytes);
            throw new IllegalStateException(
                    "Indexing stopped to preserve database storage headroom; database usage is near its configured limit");
        }
        log.debug(
                "Database storage before embedding batch: {} of {} bytes",
                currentBytes,
                maximumDatabaseBytes);
    }

    private long estimateAdditionalBytes(List<Document> documents) {
        long estimate = 0;
        long vectorBytes = Math.multiplyExact((long) vectorDimensions, Float.BYTES);
        for (Document document : documents) {
            long contentBytes = document.getText().getBytes(StandardCharsets.UTF_8).length;
            long rowEstimate = Math.addExact(
                    Math.multiplyExact(Math.addExact(contentBytes, vectorBytes), STORAGE_SAFETY_MULTIPLIER),
                    ESTIMATED_ROW_OVERHEAD_BYTES);
            estimate = Math.addExact(estimate, rowEstimate);
        }
        return estimate;
    }
}
