package Codewright.backend.services.ai;

public final class RagSettings {
    /** Number of chunks retrieved during initial vector similarity search. */
    public static final int TOP_K_CHUNKS = 8;

    /** Metadata key identifying the repository. */
    public static final String METADATA_REPO_ID = "repoId";

    /** Metadata key identifying the source file. */
    public static final String METADATA_FILE_PATH = "filePath";

    /** Metadata key identifying the chunk's position. */
    public static final String METADATA_CHUNK_INDEX = "chunkIndex";

    /** Alternative chunk index key used by existing indexed documents. */
    public static final String METADATA_CHUNK_INDEX_SNAKE_CASE = "chunk_index";

    /** Distance returned by vector similarity search. */
    public static final String METADATA_DISTANCE = "distance";

    /** Max time (ms) to keep an SSE stream open. */
    public static final long STREAM_TIMEOUT_MS = 180_000L;

    private RagSettings() {
    }
}
