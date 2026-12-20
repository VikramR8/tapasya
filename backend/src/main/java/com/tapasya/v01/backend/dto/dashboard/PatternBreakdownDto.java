package com.tapasya.v01.backend.dto.dashboard;

public record PatternBreakdownDto(
        Long id,
        String name,
        String slug,
        long total,
        long solved,
        long mastered,
        long pending
) {
}
