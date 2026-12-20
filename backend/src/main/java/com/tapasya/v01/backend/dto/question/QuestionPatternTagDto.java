package com.tapasya.v01.backend.dto.question;

import com.tapasya.v01.backend.entity.Pattern;

public record QuestionPatternTagDto(
        Long id,
        String name,
        String slug,
        String domainName,
        String domainSlug
) {
    public static QuestionPatternTagDto from(Pattern pattern) {
        Pattern parent = pattern.getParent();
        return new QuestionPatternTagDto(
                pattern.getId(),
                pattern.getName(),
                pattern.getSlug(),
                parent != null ? parent.getName() : pattern.getName(),
                parent != null ? parent.getSlug() : pattern.getSlug()
        );
    }
}
