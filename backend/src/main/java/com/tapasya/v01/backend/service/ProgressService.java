package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.dto.progress.LogAttemptRequest;
import com.tapasya.v01.backend.dto.progress.RevisionItemResponse;
import com.tapasya.v01.backend.dto.progress.RevisionQueueResponse;
import com.tapasya.v01.backend.dto.progress.UpdateNotesRequest;
import com.tapasya.v01.backend.dto.question.QuestionResponse;
import com.tapasya.v01.backend.entity.ActivityEventType;
import com.tapasya.v01.backend.entity.ActivityLog;
import com.tapasya.v01.backend.entity.ProgressStatus;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.entity.SolveMode;
import com.tapasya.v01.backend.entity.User;
import com.tapasya.v01.backend.entity.UserQuestionProgress;
import com.tapasya.v01.backend.exception.BadRequestException;
import com.tapasya.v01.backend.exception.ResourceNotFoundException;
import com.tapasya.v01.backend.repository.ActivityLogRepository;
import com.tapasya.v01.backend.repository.QuestionRepository;
import com.tapasya.v01.backend.repository.UserQuestionProgressRepository;
import com.tapasya.v01.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class ProgressService {

    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final UserQuestionProgressRepository progressRepository;
    private final ActivityLogRepository activityLogRepository;

    @Transactional
    public QuestionResponse logAttempt(Long userId, String externalKey, LogAttemptRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Question question = findQuestionOrThrow(externalKey);

        LocalDate activityDate = request.activityDate() != null ? request.activityDate() : LocalDate.now();
        Instant now = Instant.now();

        UserQuestionProgress existing = progressRepository
                .findByUserIdAndQuestionId(userId, question.getId())
                .orElse(null);

        boolean isFirstSolve = existing == null;
        int previousStreak = isFirstSolve ? 0 : existing.getIndependentStreak();
        Instant previousMasteredAt = isFirstSolve ? null : existing.getMasteredAt();

        RevisionDecision decision = evaluateRevisionDecision(
                previousStreak,
                request.solveMode(),
                activityDate,
                now,
                previousMasteredAt
        );

        UserQuestionProgress progress;
        if (isFirstSolve) {
            progress = UserQuestionProgress.builder()
                    .user(user)
                    .question(question)
                    .status(decision.status())
                    .lastSolveMode(request.solveMode())
                    .independentStreak(decision.independentStreak())
                    .totalAttempts(1)
                    .notes(normalizeNotes(request.notes()))
                    .firstSolvedAt(now)
                    .lastSolvedAt(now)
                    .nextRevisionAt(decision.nextRevisionAt())
                    .masteredAt(decision.masteredAt())
                    .build();
        } else {
            progress = existing;
            progress.setStatus(decision.status());
            progress.setLastSolveMode(request.solveMode());
            progress.setIndependentStreak(decision.independentStreak());
            progress.setTotalAttempts(existing.getTotalAttempts() + 1);
            if (request.notes() != null) {
                progress.setNotes(normalizeNotes(request.notes()));
            }
            progress.setLastSolvedAt(now);
            progress.setNextRevisionAt(decision.nextRevisionAt());
            progress.setMasteredAt(decision.masteredAt());
        }

        UserQuestionProgress savedProgress = progressRepository.save(progress);

        ActivityLog activityLog = ActivityLog.builder()
                .user(user)
                .question(question)
                .eventType(isFirstSolve ? ActivityEventType.FIRST_SOLVE : ActivityEventType.REVISION)
                .solveMode(request.solveMode())
                .activityDate(activityDate)
                .build();
        activityLogRepository.save(activityLog);

        return QuestionResponse.from(question, savedProgress);
    }

    @Transactional
    public QuestionResponse updateNotes(Long userId, String externalKey, UpdateNotesRequest request) {
        Question question = findQuestionOrThrow(externalKey);

        UserQuestionProgress progress = progressRepository
                .findByUserIdAndQuestionId(userId, question.getId())
                .orElseThrow(() -> new BadRequestException(
                        "Log a solve attempt for " + question.getExternalKey() + " before saving notes"
                ));

        progress.setNotes(normalizeNotes(request.notes()));
        UserQuestionProgress saved = progressRepository.save(progress);
        return QuestionResponse.from(question, saved);
    }

    @Transactional
    public void resetProgress(Long userId, String externalKey) {
        Question question = findQuestionOrThrow(externalKey);
        activityLogRepository.deleteByUserIdAndQuestionId(userId, question.getId());
        progressRepository.deleteByUserIdAndQuestionId(userId, question.getId());
    }

    @Transactional(readOnly = true)
    public RevisionQueueResponse getRevisionQueue(Long userId) {
        LocalDate today = LocalDate.now();
        List<UserQuestionProgress> scheduled = progressRepository
                .findScheduledRevisions(userId, ProgressStatus.MASTERED);
        long masteredCount = progressRepository.countByUserIdAndStatus(userId, ProgressStatus.MASTERED);

        List<RevisionItemResponse> due = new ArrayList<>();
        List<RevisionItemResponse> upcoming = new ArrayList<>();

        for (UserQuestionProgress progress : scheduled) {
            RevisionItemResponse item = RevisionItemResponse.from(progress, today);
            if (!progress.getNextRevisionAt().isAfter(today)) {
                due.add(item);
            } else {
                upcoming.add(item);
            }
        }

        return new RevisionQueueResponse(
                due.size(),
                upcoming.size(),
                masteredCount,
                due,
                upcoming
        );
    }

    /**
     * Computes next spaced-repetition status, streak, and revision date:
     * READ_SOLUTION -> +2 days (reset streak), USED_HINT -> +4 days (reset streak),
     * INDEPENDENT -> +7 days on 1st independent solve, MASTERED (no recommendation) on 2nd consecutive.
     */
    RevisionDecision evaluateRevisionDecision(
            int previousStreak,
            SolveMode solveMode,
            LocalDate activityDate,
            Instant now,
            Instant previousMasteredAt
    ) {
        return switch (solveMode) {
            case READ_SOLUTION -> new RevisionDecision(
                    ProgressStatus.SOLVED,
                    0,
                    activityDate.plusDays(2),
                    null
            );
            case USED_HINT -> new RevisionDecision(
                    ProgressStatus.SOLVED,
                    0,
                    activityDate.plusDays(4),
                    null
            );
            case INDEPENDENT -> {
                if (previousStreak >= 1) {
                    Instant masteredAt = previousMasteredAt != null ? previousMasteredAt : now;
                    yield new RevisionDecision(ProgressStatus.MASTERED, 2, null, masteredAt);
                }
                yield new RevisionDecision(ProgressStatus.SOLVED, 1, activityDate.plusDays(7), null);
            }
        };
    }

    private Question findQuestionOrThrow(String externalKey) {
        String normalizedKey = externalKey.trim().toUpperCase(Locale.ROOT);
        return questionRepository.findByExternalKeyWithPatterns(normalizedKey)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + normalizedKey));
    }

    private String normalizeNotes(String notes) {
        if (notes == null) {
            return null;
        }
        String trimmed = notes.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    record RevisionDecision(
            ProgressStatus status,
            int independentStreak,
            LocalDate nextRevisionAt,
            Instant masteredAt
    ) {
    }
}
