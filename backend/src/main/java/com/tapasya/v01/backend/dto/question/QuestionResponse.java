package com.tapasya.v01.backend.dto.question;

import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Pattern;
import com.tapasya.v01.backend.entity.PatternLayer;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.entity.ProgressStatus;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.entity.SolveMode;
import com.tapasya.v01.backend.entity.UserQuestionProgress;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

public record QuestionResponse(
        Long id,
        String externalKey,
        String title,
        Platform platform,
        Difficulty difficulty,
        PatternLayer layer,
        String problemUrl,
        String keyTrick,
        int sheetOrder,
        List<QuestionPatternTagDto> patterns,
        DisplayStatus status,
        SolveMode lastSolveMode,
        int independentStreak,
        int totalAttempts,
        String notes,
        Instant firstSolvedAt,
        Instant lastSolvedAt,
        LocalDate nextRevisionAt,
        Instant masteredAt
) {
    public static QuestionResponse from(Question question, UserQuestionProgress progress) {
        List<QuestionPatternTagDto> patternDtos = question.getPatterns().stream()
                .sorted(Comparator.comparingInt(Pattern::getDisplayOrder))
                .map(QuestionPatternTagDto::from)
                .toList();

        DisplayStatus displayStatus = toDisplayStatus(progress);

        return new QuestionResponse(
                question.getId(),
                question.getExternalKey(),
                question.getTitle(),
                question.getPlatform(),
                question.getDifficulty(),
                question.getLayer(),
                question.getProblemUrl(),
                question.getKeyTrick(),
                question.getSheetOrder(),
                patternDtos,
                displayStatus,
                progress != null ? progress.getLastSolveMode() : null,
                progress != null ? progress.getIndependentStreak() : 0,
                progress != null ? progress.getTotalAttempts() : 0,
                progress != null ? progress.getNotes() : null,
                progress != null ? progress.getFirstSolvedAt() : null,
                progress != null ? progress.getLastSolvedAt() : null,
                progress != null ? progress.getNextRevisionAt() : null,
                progress != null ? progress.getMasteredAt() : null
        );
    }

    public static DisplayStatus toDisplayStatus(UserQuestionProgress progress) {
        if (progress == null) {
            return DisplayStatus.PENDING;
        }
        return progress.getStatus() == ProgressStatus.MASTERED
                ? DisplayStatus.MASTERED
                : DisplayStatus.SOLVED;
    }
}
