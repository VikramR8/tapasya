package com.tapasya.v01.backend.dto.topic;

import com.tapasya.v01.backend.entity.PatternLayer;

public record TopicSummaryResponse(
        Long id,
        int displayOrder,
        String name,
        String slug,
        PatternLayer layer,
        long total,
        long solved,
        long mastered,
        long inRevision,
        long pending,
        double completionPercentage,
        long easyCount,
        long mediumCount,
        long hardCount,
        long masterCount,
        int subPatternCount
) {
}
