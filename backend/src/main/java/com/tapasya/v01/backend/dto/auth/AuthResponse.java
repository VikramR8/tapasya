package com.tapasya.v01.backend.dto.auth;

public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresInMs,
        UserProfileResponse user
) {
    public static AuthResponse bearer(String accessToken, long expiresInMs, UserProfileResponse user) {
        return new AuthResponse(accessToken, "Bearer", expiresInMs, user);
    }
}
