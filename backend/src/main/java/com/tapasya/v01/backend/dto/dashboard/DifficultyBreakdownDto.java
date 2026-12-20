package com.tapasya.v01.backend.dto.dashboard;

import com.tapasya.v01.backend.entity.Difficulty;

public record DifficultyBreakdownDto(
        Difficulty difficulty,
        long total,
        long solved,
        long mastered,
        long pending
) {
}
