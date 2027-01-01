package com.tapasya.v01.backend.dto.dashboard;

import java.util.List;

public record DashboardResponse(
        long totalQuestions,
        long solvedCount,
        long inRevisionCount,
        long masteredCount,
        long pendingCount,
        long dueForRevisionCount,
        double completionPercentage,
        int currentStreak,
        int longestStreak,
        int totalActiveDays,
        boolean solvedToday,
        TodayProgressDto today,
        List<DifficultyBreakdownDto> byDifficulty,
        List<PlatformBreakdownDto> byPlatform,
        List<DomainBreakdownDto> byDomain
) {
}
