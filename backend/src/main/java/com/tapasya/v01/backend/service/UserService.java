package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.dto.auth.UserProfileResponse;
import com.tapasya.v01.backend.dto.user.UpdateProfileRequest;
import com.tapasya.v01.backend.entity.User;
import com.tapasya.v01.backend.exception.ResourceNotFoundException;
import com.tapasya.v01.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUserOrThrow(userId);
        String fullName = request.fullName() != null ? request.fullName().trim() : null;
        user.setFullName(fullName != null && !fullName.isEmpty() ? fullName : null);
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
}
