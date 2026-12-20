package com.tapasya.v01.backend.dto.dashboard;

import java.time.LocalDate;
import java.util.List;

public record HeatmapResponse(
        LocalDate fromDate,
        LocalDate toDate,
        long totalActivities,
        int activeDays,
        List<HeatmapDayDto> days
) {
}
