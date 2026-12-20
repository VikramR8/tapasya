package com.tapasya.v01.backend.dto.question;

public record PatternSummaryDto(
        Long id,
        String name,
        String slug,
        int displayOrder,
        long questionCount
) {
}
