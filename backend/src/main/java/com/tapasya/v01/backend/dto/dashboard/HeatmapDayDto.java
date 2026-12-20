package com.tapasya.v01.backend.dto.dashboard;

import java.time.LocalDate;

public record HeatmapDayDto(
        LocalDate date,
        long count
) {
}
