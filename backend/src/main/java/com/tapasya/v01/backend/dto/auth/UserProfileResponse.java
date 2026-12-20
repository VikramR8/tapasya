package com.tapasya.v01.backend.dto.auth;

import com.tapasya.v01.backend.entity.Role;
import com.tapasya.v01.backend.entity.User;

import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String username,
        String email,
        String fullName,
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
                user.getRole(),
                user.getProfileImageUrl(),
                user.getCreatedAt()
        );
    }
}
