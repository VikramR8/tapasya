package com.tapasya.v01.backend.dto.dashboard;

import com.tapasya.v01.backend.entity.Platform;

public record PlatformBreakdownDto(
        Platform platform,
        long total,
        long solved,
        long mastered,
        long pending
) {
}
