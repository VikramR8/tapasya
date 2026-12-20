package com.tapasya.v01.backend.dto.progress;

import java.util.List;

public record RevisionQueueResponse(
        int dueCount,
        int upcomingCount,
        long masteredCount,
        List<RevisionItemResponse> dueQuestions,
        List<RevisionItemResponse> upcomingQuestions
) {
}
