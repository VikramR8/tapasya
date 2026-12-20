package com.tapasya.v01.backend.dto.question;

import java.util.List;

public record DomainPatternsResponse(
        Long id,
        String name,
        String slug,
        int displayOrder,
        long totalQuestions,
        List<PatternSummaryDto> subPatterns
) {
}
