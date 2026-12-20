package com.tapasya.v01.backend.dto.progress;

import com.tapasya.v01.backend.dto.question.QuestionPatternTagDto;
import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Pattern;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.entity.ProgressStatus;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.entity.SolveMode;
import com.tapasya.v01.backend.entity.UserQuestionProgress;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;

public record RevisionItemResponse(
        Long questionId,
        String externalKey,
        String title,
        Platform platform,
        Difficulty difficulty,
        String problemUrl,
        int sheetOrder,
        List<QuestionPatternTagDto> patterns,
        ProgressStatus status,
        SolveMode lastSolveMode,
        int independentStreak,
        int totalAttempts,
        String notes,
        Instant lastSolvedAt,
        LocalDate nextRevisionAt,
        long overdueDays
) {
    public static RevisionItemResponse from(UserQuestionProgress progress, LocalDate today) {
        Question question = progress.getQuestion();
        List<QuestionPatternTagDto> patternDtos = question.getPatterns().stream()
                .sorted(Comparator.comparingInt(Pattern::getDisplayOrder))
                .map(QuestionPatternTagDto::from)
                .toList();

        long overdue = 0L;
        if (progress.getNextRevisionAt() != null && progress.getNextRevisionAt().isBefore(today)) {
            overdue = ChronoUnit.DAYS.between(progress.getNextRevisionAt(), today);
        }

        return new RevisionItemResponse(
                question.getId(),
                question.getExternalKey(),
                question.getTitle(),
                question.getPlatform(),
                question.getDifficulty(),
                question.getProblemUrl(),
                question.getSheetOrder(),
                patternDtos,
                progress.getStatus(),
                progress.getLastSolveMode(),
                progress.getIndependentStreak(),
                progress.getTotalAttempts(),
                progress.getNotes(),
                progress.getLastSolvedAt(),
                progress.getNextRevisionAt(),
                overdue
        );
    }
}
