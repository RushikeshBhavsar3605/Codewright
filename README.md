# Codewright - AI-powered codebase exploration and repository Q&A

Codewright helps developers understand unfamiliar GitHub repositories through natural-language conversations. It indexes source code into vector embeddings and uses a two-stage retrieval pipeline to generate context-aware answers grounded in actual repository files.

Instead of navigating through multiple files manually, developers can ask questions about their codebase and receive streaming answers with file-level GitHub citations.

## Features

- **GitHub Integration:** OAuth2 authentication and discovery of accessible public and private repositories.
- **Intelligent Code Indexing:** Asynchronous repository ingestion with support for 45 file extensions, batched embeddings, and resource-aware processing.
- **Two-Stage RAG:** Combines semantic chunk retrieval with file-level context expansion to preserve relevant source-code context.
- **Streaming AI Chat:** Real-time token streaming using Server-Sent Events (SSE), with support for Markdown, syntax-highlighted code, Mermaid diagrams, and LaTeX.
- **Grounded Responses:** Answers based on retrieved repository code, with file-level citations linking directly to GitHub.

## Two-Stage Code Retrieval

Unlike conventional flat top-K chunk retrieval, Codewright expands semantic matches into larger source-code contexts:

1. **Chunk Retrieval:** Uses cosine similarity search to identify relevant code chunks and select candidate files.
2. **File Expansion:** Reconstructs complete files where possible, falling back to neighboring chunks for oversized files.

Context assembly is bounded by a configurable 30,000-character budget, helping balance code context and prompt size.

## Tech Stack

- **Backend:** Java 21, Spring Boot, Spring AI
- **Frontend:** Next.js, React, TypeScript
- **Database & Vector Search:** PostgreSQL 16, pgvector, HNSW, cosine similarity
- **AI & Embeddings:** Google Gemini, `gemini-embedding-001`
- **Authentication:** Spring Security, GitHub OAuth2
- **State Management:** TanStack Query
- **Streaming & Rendering:** Server-Sent Events (SSE), Streamdown, Mermaid, KaTeX
- **Styling:** Tailwind CSS, shadcn/ui
- **Testing:** JUnit 5, Mockito
- **Infrastructure:** Docker Compose

## Engineering Highlights

- Designed a two-stage retrieval pipeline with cosine-distance-based file selection and adaptive context expansion.
- Implemented bounded asynchronous indexing with backpressure, resource limits, and failure recovery.
- Built a PostgreSQL storage-monitoring mechanism to prevent indexing from exceeding configured database capacity.
- Implemented end-to-end streaming by bridging Spring AI's reactive response stream with SSE and a custom `ReadableStream` parser.
- Integrated GitHub OAuth2 with encrypted access-token storage and server-side session authentication.

![trace](https://rushikesh-bhavsar.vercel.app/api/codewright-visit)
