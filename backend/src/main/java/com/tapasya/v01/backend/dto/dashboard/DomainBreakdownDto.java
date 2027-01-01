package com.tapasya.v01.backend.dto.dashboard;

import com.tapasya.v01.backend.entity.PatternLayer;

import java.util.List;

public record DomainBreakdownDto(
        Long id,
        String name,
        String slug,
        PatternLayer layer,
        long total,
        long solved,
        long mastered,
        long pending,
        List<PatternBreakdownDto> patterns
) {
}
