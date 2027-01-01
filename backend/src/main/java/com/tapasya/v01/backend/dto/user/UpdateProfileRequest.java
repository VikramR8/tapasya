package com.tapasya.v01.backend.dto.user;

import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @Size(max = 100, message = "Full name must be at most 100 characters")
        String fullName,
        @Size(max = 280, message = "Bio must be at most 280 characters")
        String bio,
        @Size(max = 140, message = "College must be at most 140 characters")
        String college,
        @Size(max = 100, message = "Location must be at most 100 characters")
        String location,
        @Size(max = 400, message = "Skills must be at most 400 characters")
        String skills,
        @Size(max = 255, message = "GitHub URL must be at most 255 characters")
        String githubUrl,
        @Size(max = 255, message = "LinkedIn URL must be at most 255 characters")
        String linkedinUrl
) {
}
