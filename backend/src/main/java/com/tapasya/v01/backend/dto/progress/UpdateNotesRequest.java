package com.tapasya.v01.backend.dto.progress;

import jakarta.validation.constraints.Size;

public record UpdateNotesRequest(
        @Size(max = 5000, message = "Notes must be at most 5000 characters")
        String notes
) {
}
