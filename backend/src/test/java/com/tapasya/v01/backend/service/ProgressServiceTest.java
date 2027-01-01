package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.dto.progress.LogAttemptRequest;
import com.tapasya.v01.backend.dto.question.DisplayStatus;
import com.tapasya.v01.backend.dto.question.QuestionResponse;
import com.tapasya.v01.backend.entity.ActivityEventType;
import com.tapasya.v01.backend.entity.ActivityLog;
import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.entity.ProgressStatus;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.entity.Role;
import com.tapasya.v01.backend.entity.SolveMode;
import com.tapasya.v01.backend.entity.User;
import com.tapasya.v01.backend.entity.UserQuestionProgress;
import com.tapasya.v01.backend.repository.ActivityLogRepository;
import com.tapasya.v01.backend.repository.QuestionRepository;
import com.tapasya.v01.backend.repository.UserQuestionProgressRepository;
import com.tapasya.v01.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProgressServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private QuestionRepository questionRepository;
    @Mock
    private UserQuestionProgressRepository progressRepository;
    @Mock
    private ActivityLogRepository activityLogRepository;

    private ProgressService progressService;

    @BeforeEach
    void setUp() {
        progressService = new ProgressService(
                userRepository,
                questionRepository,
                progressRepository,
                activityLogRepository
        );
    }

    @Test
    void evaluateSpacedRepetitionCycleMatchesAllRules() {
        LocalDate day0 = LocalDate.of(2026, 12, 20);
        Instant now = Instant.parse("2026-12-20T10:00:00Z");

        // 1. Read solution -> +2 days, streak 0
        ProgressService.RevisionDecision afterRead = progressService.evaluateRevisionDecision(
                0, SolveMode.READ_SOLUTION, day0, now, null
        );
        assertEquals(ProgressStatus.SOLVED, afterRead.status());
        assertEquals(0, afterRead.independentStreak());
        assertEquals(day0.plusDays(2), afterRead.nextRevisionAt());
        assertNull(afterRead.masteredAt());

        // 2. Used hint -> +4 days, streak 0
        LocalDate day2 = day0.plusDays(2);
        ProgressService.RevisionDecision afterHint = progressService.evaluateRevisionDecision(
                afterRead.independentStreak(), SolveMode.USED_HINT, day2, now, null
        );
        assertEquals(ProgressStatus.SOLVED, afterHint.status());
        assertEquals(0, afterHint.independentStreak());
        assertEquals(day2.plusDays(4), afterHint.nextRevisionAt());
        assertNull(afterHint.masteredAt());

        // 3. First independent solve -> +7 days, streak 1
        LocalDate day6 = day2.plusDays(4);
        ProgressService.RevisionDecision afterIndep1 = progressService.evaluateRevisionDecision(
                afterHint.independentStreak(), SolveMode.INDEPENDENT, day6, now, null
        );
        assertEquals(ProgressStatus.SOLVED, afterIndep1.status());
        assertEquals(1, afterIndep1.independentStreak());
        assertEquals(day6.plusDays(7), afterIndep1.nextRevisionAt());
        assertNull(afterIndep1.masteredAt());

        // 4. Second consecutive independent solve -> MASTERED, stop recommending
        LocalDate day13 = day6.plusDays(7);
        ProgressService.RevisionDecision afterIndep2 = progressService.evaluateRevisionDecision(
                afterIndep1.independentStreak(), SolveMode.INDEPENDENT, day13, now, null
        );
        assertEquals(ProgressStatus.MASTERED, afterIndep2.status());
        assertEquals(2, afterIndep2.independentStreak());
        assertNull(afterIndep2.nextRevisionAt());
        assertNotNull(afterIndep2.masteredAt());
    }

    @Test
    void takingHintAfterOneIndependentSolveResetsStreakToZero() {
        LocalDate today = LocalDate.of(2026, 12, 20);
        Instant now = Instant.parse("2026-12-20T10:00:00Z");

        ProgressService.RevisionDecision resetByHint = progressService.evaluateRevisionDecision(
                1, SolveMode.USED_HINT, today, now, null
        );
        assertEquals(ProgressStatus.SOLVED, resetByHint.status());
        assertEquals(0, resetByHint.independentStreak());
        assertEquals(today.plusDays(4), resetByHint.nextRevisionAt());
        assertNull(resetByHint.masteredAt());

        ProgressService.RevisionDecision nextIndependent = progressService.evaluateRevisionDecision(
                resetByHint.independentStreak(), SolveMode.INDEPENDENT, today.plusDays(4), now, null
        );
        assertEquals(ProgressStatus.SOLVED, nextIndependent.status());
        assertEquals(1, nextIndependent.independentStreak());
        assertEquals(today.plusDays(11), nextIndependent.nextRevisionAt());
    }

    @Test
    void logAttemptCreatesFirstSolveAndPreservesExistingNotesOnRevisionWhenOmitted() {
        User user = User.builder()
                .id(1L)
                .username("johndoe")
                .email("johndoe@mail.com")
                .passwordHash("hash")
                .role(Role.USER)
                .build();
        Question question = Question.builder()
                .id(42L)
                .externalKey("TAP-042")
                .title("Two Sum II - Input Array Is Sorted")
                .platform(Platform.LEETCODE)
                .difficulty(Difficulty.MEDIUM)
                .problemUrl("https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/")
                .sheetOrder(42)
                .patterns(new HashSet<>())
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(questionRepository.findByExternalKeyWithPatterns("TAP-042")).thenReturn(Optional.of(question));
        when(progressRepository.save(any(UserQuestionProgress.class))).thenAnswer(inv -> inv.getArgument(0));
        when(activityLogRepository.save(any(ActivityLog.class))).thenAnswer(inv -> inv.getArgument(0));

        // First solve with notes
        LocalDate day0 = LocalDate.of(2026, 12, 20);
        when(progressRepository.findByUserIdAndQuestionId(1L, 42L)).thenReturn(Optional.empty());

        QuestionResponse first = progressService.logAttempt(
                1L,
                "tap-042",
                new LogAttemptRequest(SolveMode.INDEPENDENT, "Left & right pointers", day0)
        );
        assertEquals(DisplayStatus.SOLVED, first.status());
        assertEquals(1, first.independentStreak());
        assertEquals("Left & right pointers", first.notes());
        assertEquals(day0.plusDays(7), first.nextRevisionAt());

        ArgumentCaptor<ActivityLog> logCaptor = ArgumentCaptor.forClass(ActivityLog.class);
        verify(activityLogRepository).save(logCaptor.capture());
        assertEquals(ActivityEventType.FIRST_SOLVE, logCaptor.getValue().getEventType());

        // Second solve without notes should preserve existing notes and graduate to MASTERED
        UserQuestionProgress existing = UserQuestionProgress.builder()
                .id(10L)
                .user(user)
                .question(question)
                .status(ProgressStatus.SOLVED)
                .lastSolveMode(SolveMode.INDEPENDENT)
                .independentStreak(1)
                .totalAttempts(1)
                .notes("Left & right pointers")
                .firstSolvedAt(Instant.now())
                .lastSolvedAt(Instant.now())
                .nextRevisionAt(day0.plusDays(7))
                .build();
        when(progressRepository.findByUserIdAndQuestionId(1L, 42L)).thenReturn(Optional.of(existing));

        QuestionResponse second = progressService.logAttempt(
                1L,
                "TAP-042",
                new LogAttemptRequest(SolveMode.INDEPENDENT, null, day0.plusDays(7))
        );
        assertEquals(DisplayStatus.MASTERED, second.status());
        assertEquals(2, second.independentStreak());
        assertEquals(2, second.totalAttempts());
        assertEquals("Left & right pointers", second.notes());
        assertNull(second.nextRevisionAt());
    }
}
