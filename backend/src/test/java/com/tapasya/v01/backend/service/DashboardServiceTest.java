package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.exception.BadRequestException;
import com.tapasya.v01.backend.repository.ActivityLogRepository;
import com.tapasya.v01.backend.repository.PatternRepository;
import com.tapasya.v01.backend.repository.QuestionRepository;
import com.tapasya.v01.backend.repository.UserQuestionProgressRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private PatternRepository patternRepository;
    @Mock
    private QuestionRepository questionRepository;
    @Mock
    private UserQuestionProgressRepository progressRepository;
    @Mock
    private ActivityLogRepository activityLogRepository;

    private DashboardService dashboardService;

    @BeforeEach
    void setUp() {
        dashboardService = new DashboardService(
                patternRepository,
                questionRepository,
                progressRepository,
                activityLogRepository
        );
    }

    @Test
    void calculateStreaksHandlesEmptyTodayYesterdayAndGaps() {
        LocalDate today = LocalDate.of(2026, 12, 20);

        DashboardService.StreakStats empty = dashboardService.calculateStreaks(List.of(), today);
        assertEquals(0, empty.currentStreak());
        assertEquals(0, empty.longestStreak());
        assertFalse(empty.solvedToday());

        // Solved today and yesterday, plus an older 4-day streak
        List<LocalDate> dates = List.of(
                today,
                today.minusDays(1),
                today.minusDays(4),
                today.minusDays(5),
                today.minusDays(6),
                today.minusDays(7)
        );
        DashboardService.StreakStats activeToday = dashboardService.calculateStreaks(dates, today);
        assertEquals(2, activeToday.currentStreak());
        assertEquals(4, activeToday.longestStreak());
        assertTrue(activeToday.solvedToday());

        // Solved yesterday + day before (streak still alive today until midnight!)
        DashboardService.StreakStats activeYesterday = dashboardService.calculateStreaks(
                List.of(today.minusDays(1), today.minusDays(2)),
                today
        );
        assertEquals(2, activeYesterday.currentStreak());
        assertEquals(2, activeYesterday.longestStreak());
        assertFalse(activeYesterday.solvedToday());

        // Last solved 2 days ago -> current streak broken
        DashboardService.StreakStats broken = dashboardService.calculateStreaks(
                List.of(today.minusDays(2), today.minusDays(3), today.minusDays(4)),
                today
        );
        assertEquals(0, broken.currentStreak());
        assertEquals(3, broken.longestStreak());
        assertFalse(broken.solvedToday());
    }

    @Test
    void getHeatmapRejectsInvalidDaysRange() {
        assertThrows(BadRequestException.class, () -> dashboardService.getHeatmap(1L, 0));
        assertThrows(BadRequestException.class, () -> dashboardService.getHeatmap(1L, 367));
    }
}
