package com.tapasya.v01.backend.dto.dashboard;

import java.util.List;

public record DomainBreakdownDto(
        Long id,
        String name,
        String slug,
        long total,
        long solved,
        long mastered,
        long pending,
        List<PatternBreakdownDto> patterns
) {
}
