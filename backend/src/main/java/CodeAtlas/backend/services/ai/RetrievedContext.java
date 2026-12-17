package CodeAtlas.backend.services.ai;

import java.util.List;

import CodeAtlas.backend.dto.CitationDto;

public record RetrievedContext(
        List<CitationDto> citations,
        String contextText) {
}
