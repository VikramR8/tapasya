package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.dto.auth.UserProfileResponse;
import com.tapasya.v01.backend.dto.user.UpdateProfileRequest;
import com.tapasya.v01.backend.entity.User;
import com.tapasya.v01.backend.exception.BadRequestException;
import com.tapasya.v01.backend.exception.ResourceNotFoundException;
import com.tapasya.v01.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;
import java.util.Arrays;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUserOrThrow(userId);
        user.setFullName(normalizeOptionalText(request.fullName()));
        user.setBio(normalizeOptionalText(request.bio()));
        user.setCollege(normalizeOptionalText(request.college()));
        user.setLocation(normalizeOptionalText(request.location()));
        user.setSkills(normalizeSkills(request.skills()));
        user.setGithubUrl(normalizeOptionalUrl(request.githubUrl(), "GitHub URL"));
        user.setLinkedinUrl(normalizeOptionalUrl(request.linkedinUrl(), "LinkedIn URL"));
        return UserProfileResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserProfileResponse uploadAvatar(Long userId, MultipartFile file) {
        User user = findUserOrThrow(userId);
        String previousPublicId = user.getProfileImagePublicId();

        CloudinaryService.CloudinaryUploadResult uploaded = cloudinaryService.uploadImage(file);
        user.setProfileImageUrl(uploaded.secureUrl());
        user.setProfileImagePublicId(uploaded.publicId());
        User saved = userRepository.save(user);

        if (previousPublicId != null && !previousPublicId.equals(uploaded.publicId())) {
            cloudinaryService.deleteImageQuietly(previousPublicId);
        }

        return UserProfileResponse.from(saved);
    }

    @Transactional
    public UserProfileResponse removeAvatar(Long userId) {
        User user = findUserOrThrow(userId);
        String previousPublicId = user.getProfileImagePublicId();

        user.setProfileImageUrl(null);
        user.setProfileImagePublicId(null);
        User saved = userRepository.save(user);

        cloudinaryService.deleteImageQuietly(previousPublicId);
        return UserProfileResponse.from(saved);
    }

    private User findUserOrThrow(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String normalizeOptionalText(String raw) {
        if (raw == null) return null;
        String trimmed = raw.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizeSkills(String raw) {
        if (raw == null) return null;
        String cleaned = Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .collect(Collectors.joining(", "));
        return cleaned.isEmpty() ? null : cleaned;
    }

    private String normalizeOptionalUrl(String raw, String label) {
        String trimmed = normalizeOptionalText(raw);
        if (trimmed == null) return null;
        try {
            URI uri = URI.create(trimmed);
            String scheme = uri.getScheme();
            if (scheme == null || (!scheme.equalsIgnoreCase("http") && !scheme.equalsIgnoreCase("https")) || uri.getHost() == null) {
                throw new BadRequestException(label + " must start with http:// or https://");
            }
            return trimmed;
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException(label + " is not a valid URL");
        }
    }
}
