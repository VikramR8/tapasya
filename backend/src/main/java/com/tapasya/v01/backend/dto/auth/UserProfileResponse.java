package com.tapasya.v01.backend.dto.auth;

import com.tapasya.v01.backend.entity.Role;
import com.tapasya.v01.backend.entity.User;

import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String username,
        String email,
        String fullName,
        String bio,
        String college,
        String location,
        String skills,
        String githubUrl,
        String linkedinUrl,
        Role role,
        String profileImageUrl,
        Instant createdAt
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getBio(),
                user.getCollege(),
                user.getLocation(),
                user.getSkills(),
                user.getGithubUrl(),
                user.getLinkedinUrl(),
                user.getRole(),
                user.getProfileImageUrl(),
                user.getCreatedAt()
        );
    }
}
