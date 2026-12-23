package Codewright.backend.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.ai.document.Document;
import org.springframework.dao.DataRetrievalFailureException;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Repository
@RequiredArgsConstructor
public class VectorChunkRepository {
    private static final String FIND_BY_FILES_SQL = """
            SELECT
                content,
                metadata::text AS metadata_json
            FROM vector_store
            WHERE metadata ->> 'repoId' = :repoId
              AND metadata ->> 'filePath' IN (:filePaths)
            ORDER BY
                metadata ->> 'filePath',
                CASE
                    WHEN COALESCE(
                        metadata ->> 'chunkIndex',
                        metadata ->> 'chunk_index'
                    ) ~ '^[0-9]+$'
                    THEN COALESCE(
                        metadata ->> 'chunkIndex',
                        metadata ->> 'chunk_index'
                    )::integer
                    ELSE 2147483647
                END
            """;

    private final NamedParameterJdbcTemplate jdbcTemplate;
    private final JsonMapper jsonMapper;

    public List<Document> findByRepositoryAndFilePaths(
            UUID repositoryId,
            Collection<String> filePaths) {

        if (repositoryId == null || filePaths == null || filePaths.isEmpty()) {
            return List.of();
        }

        var parameters = new MapSqlParameterSource()
                .addValue("repoId", repositoryId.toString())
                .addValue("filePaths", List.copyOf(filePaths));

        return jdbcTemplate.query(
                FIND_BY_FILES_SQL,
                parameters,
                this::mapDocument);
    }

    private Document mapDocument(ResultSet rs, int rowNum) throws SQLException {
        String content = rs.getString("content");
        String metadataJson = rs.getString("metadata_json");

        try {
            Map<String, Object> metadata = jsonMapper.readValue(
                    metadataJson,
                    new TypeReference<>() {
                    });

            return new Document(content, metadata);

        } catch (JacksonException ex) {
            throw new DataRetrievalFailureException(
                    "Failed to deserialize vector document metadata", ex);
        }
    }
}
