package com.tapasya.v01.backend.dto.progress;

import com.tapasya.v01.backend.entity.SolveMode;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record LogAttemptRequest(
        @NotNull(message = "Solve mode is required")
        SolveMode solveMode,

        @Size(max = 5000, message = "Notes must be at most 5000 characters")
        String notes,

        @PastOrPresent(message = "Activity date cannot be in the future")
        LocalDate activityDate
) {
}
