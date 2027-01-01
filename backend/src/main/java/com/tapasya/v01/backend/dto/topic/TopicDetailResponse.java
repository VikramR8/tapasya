package com.tapasya.v01.backend.dto.topic;

import com.tapasya.v01.backend.dto.question.QuestionResponse;
import com.tapasya.v01.backend.entity.PatternLayer;

import java.util.List;

public record TopicDetailResponse(
        TopicSummaryResponse topic,
        List<TopicSubPatternGroup> subPatterns,
        TopicNavRef prevTopic,
        TopicNavRef nextTopic
) {
    public record TopicSubPatternGroup(
            Long id,
            String name,
            String slug,
            PatternLayer layer,
            int displayOrder,
            long total,
            long solved,
            long mastered,
            long inRevision,
            long pending,
            double completionPercentage,
            List<QuestionResponse> questions
    ) {
    }

    public record TopicNavRef(
            int displayOrder,
            String name,
            String slug
    ) {
    }
}
