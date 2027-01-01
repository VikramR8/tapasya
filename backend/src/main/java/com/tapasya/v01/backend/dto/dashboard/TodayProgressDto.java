package com.tapasya.v01.backend.dto.dashboard;

import java.util.List;

public record TodayProgressDto(
        int totalAttempts,
        int uniqueProblems,
        int leetCode,
        int gfg,
        int leetCodeGoal,
        int gfgGoal,
        int independent,
        int usedHint,
        int readSolution,
        List<HourlyActivityDto> hourly
) {
    public record HourlyActivityDto(int hour, String label, int count) {
    }
}
