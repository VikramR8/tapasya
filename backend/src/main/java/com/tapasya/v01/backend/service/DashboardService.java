package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.dto.dashboard.DashboardResponse;
import com.tapasya.v01.backend.dto.dashboard.DifficultyBreakdownDto;
import com.tapasya.v01.backend.dto.dashboard.DomainBreakdownDto;
import com.tapasya.v01.backend.dto.dashboard.HeatmapDayDto;
import com.tapasya.v01.backend.dto.dashboard.HeatmapResponse;
import com.tapasya.v01.backend.dto.dashboard.PatternBreakdownDto;
import com.tapasya.v01.backend.dto.dashboard.PlatformBreakdownDto;
import com.tapasya.v01.backend.dto.dashboard.TodayProgressDto;
import com.tapasya.v01.backend.entity.ActivityLog;
import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Pattern;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.entity.ProgressStatus;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.entity.SolveMode;
import com.tapasya.v01.backend.entity.UserQuestionProgress;
import com.tapasya.v01.backend.exception.BadRequestException;
import com.tapasya.v01.backend.repository.ActivityLogRepository;
import com.tapasya.v01.backend.repository.PatternRepository;
import com.tapasya.v01.backend.repository.QuestionRepository;
import com.tapasya.v01.backend.repository.UserQuestionProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final PatternRepository patternRepository;
    private final QuestionRepository questionRepository;
    private final UserQuestionProgressRepository progressRepository;
    private final ActivityLogRepository activityLogRepository;

    public DashboardResponse getDashboard(Long userId) {
        LocalDate today = LocalDate.now();
        List<Pattern> allPatterns = patternRepository.findAllWithParentOrderByDisplayOrder();
        List<Question> allQuestions = questionRepository.findAllWithPatternsOrderBySheetOrder();
        Map<Long, UserQuestionProgress> progressByQuestionId = loadProgressMap(userId);
        long dueForRevisionCount = progressRepository.countDueForRevision(
                userId,
                today,
                ProgressStatus.MASTERED
        );
        List<LocalDate> activeDatesDesc = activityLogRepository.findDistinctActivityDatesDesc(userId);
        List<ActivityLog> todayLogs = activityLogRepository.findByUserIdAndActivityDateWithQuestion(userId, today);
        TodayProgressDto todayProgress = buildTodayProgress(todayLogs);

        BucketCounter overall = new BucketCounter();
        Map<Difficulty, BucketCounter> difficultyBuckets = initEnumBuckets(Difficulty.class);
        Map<Platform, BucketCounter> platformBuckets = initEnumBuckets(Platform.class);
        Map<Long, BucketCounter> subPatternBuckets = new HashMap<>();
        Map<Long, BucketCounter> domainBuckets = new HashMap<>();
        Map<Long, Set<Long>> domainSeenQuestions = new HashMap<>();

        for (Question question : allQuestions) {
            UserQuestionProgress progress = progressByQuestionId.get(question.getId());
            overall.record(progress);
            difficultyBuckets.get(question.getDifficulty()).record(progress);
            platformBuckets.get(question.getPlatform()).record(progress);

            for (Pattern tag : question.getPatterns()) {
                subPatternBuckets.computeIfAbsent(tag.getId(), k -> new BucketCounter()).record(progress);
                Long domainId = tag.getParent() != null ? tag.getParent().getId() : tag.getId();
                Set<Long> seen = domainSeenQuestions.computeIfAbsent(domainId, k -> new HashSet<>());
                if (seen.add(question.getId())) {
                    domainBuckets.computeIfAbsent(domainId, k -> new BucketCounter()).record(progress);
                }
            }
        }

        List<DifficultyBreakdownDto> byDifficulty = difficultyBuckets.entrySet().stream()
                .map(e -> new DifficultyBreakdownDto(
                        e.getKey(),
                        e.getValue().total,
                        e.getValue().solved,
                        e.getValue().mastered,
                        e.getValue().pending()
                ))
                .toList();

        List<PlatformBreakdownDto> byPlatform = platformBuckets.entrySet().stream()
                .map(e -> new PlatformBreakdownDto(
                        e.getKey(),
                        e.getValue().total,
                        e.getValue().solved,
                        e.getValue().mastered,
                        e.getValue().pending()
                ))
                .toList();

        List<DomainBreakdownDto> byDomain = buildDomainBreakdown(
                allPatterns,
                domainBuckets,
                subPatternBuckets
        );

        StreakStats streaks = calculateStreaks(activeDatesDesc, today);
        double completionPct = overall.total == 0
                ? 0.0
                : Math.round((overall.solved * 1000.0) / overall.total) / 10.0;

        return new DashboardResponse(
                overall.total,
                overall.solved,
                overall.solved - overall.mastered,
                overall.mastered,
                overall.pending(),
                dueForRevisionCount,
                completionPct,
                streaks.currentStreak(),
                streaks.longestStreak(),
                activeDatesDesc.size(),
                streaks.solvedToday(),
                todayProgress,
                byDifficulty,
                byPlatform,
                byDomain
        );
    }

    private TodayProgressDto buildTodayProgress(List<ActivityLog> todayLogs) {
        Set<Long> uniqueLc = new HashSet<>();
        Set<Long> uniqueGfg = new HashSet<>();
        Set<Long> uniqueAll = new HashSet<>();
        int independent = 0;
        int usedHint = 0;
        int readSolution = 0;
        int[] hourlyBuckets = new int[24];
        ZoneId zone = ZoneId.systemDefault();

        for (ActivityLog logEntry : todayLogs) {
            Question q = logEntry.getQuestion();
            uniqueAll.add(q.getId());
            if (q.getPlatform() == Platform.LEETCODE) {
                uniqueLc.add(q.getId());
            } else if (q.getPlatform() == Platform.GFG) {
                uniqueGfg.add(q.getId());
            }
            if (logEntry.getSolveMode() == SolveMode.INDEPENDENT) {
                independent++;
            } else if (logEntry.getSolveMode() == SolveMode.USED_HINT) {
                usedHint++;
            } else if (logEntry.getSolveMode() == SolveMode.READ_SOLUTION) {
                readSolution++;
            }
            if (logEntry.getCreatedAt() != null) {
                int hour = logEntry.getCreatedAt().atZone(zone).getHour();
                hourlyBuckets[hour]++;
            }
        }

        List<TodayProgressDto.HourlyActivityDto> hourly = new ArrayList<>(24);
        for (int h = 0; h < 24; h++) {
            String label = h == 0 ? "12a" : h < 12 ? h + "a" : h == 12 ? "12p" : (h - 12) + "p";
            hourly.add(new TodayProgressDto.HourlyActivityDto(h, label, hourlyBuckets[h]));
        }

        return new TodayProgressDto(
                todayLogs.size(),
                uniqueAll.size(),
                uniqueLc.size(),
                uniqueGfg.size(),
                3,
                2,
                independent,
                usedHint,
                readSolution,
                hourly
        );
    }

    public HeatmapResponse getHeatmap(Long userId, int days) {
        if (days < 1 || days > 366) {
            throw new BadRequestException("days must be between 1 and 366");
        }

        LocalDate toDate = LocalDate.now();
        LocalDate fromDate = toDate.minusDays(days - 1L);

        List<HeatmapDayDto> dayDtos = activityLogRepository
                .findDailyActivityCounts(userId, fromDate, toDate)
                .stream()
                .map(p -> new HeatmapDayDto(p.getActivityDate(), p.getCount()))
                .toList();

        long totalActivities = dayDtos.stream().mapToLong(HeatmapDayDto::count).sum();

        return new HeatmapResponse(
                fromDate,
                toDate,
                totalActivities,
                dayDtos.size(),
                dayDtos
        );
    }

    StreakStats calculateStreaks(List<LocalDate> activeDatesDesc, LocalDate today) {
        if (activeDatesDesc.isEmpty()) {
            return new StreakStats(0, 0, false);
        }

        boolean solvedToday = activeDatesDesc.get(0).equals(today);

        int currentStreak = 0;
        LocalDate latest = activeDatesDesc.get(0);
        if (latest.equals(today) || latest.equals(today.minusDays(1))) {
            LocalDate expected = latest;
            for (LocalDate date : activeDatesDesc) {
                if (date.equals(expected)) {
                    currentStreak++;
                    expected = expected.minusDays(1);
                } else if (date.isBefore(expected)) {
                    break;
                }
            }
        }

        int longestStreak = 0;
        int run = 0;
        LocalDate prev = null;
        for (LocalDate date : activeDatesDesc) {
            if (prev == null || date.equals(prev.minusDays(1))) {
                run++;
            } else if (!date.equals(prev)) {
                run = 1;
            }
            if (run > longestStreak) {
                longestStreak = run;
            }
            prev = date;
        }

        return new StreakStats(currentStreak, longestStreak, solvedToday);
    }

    private List<DomainBreakdownDto> buildDomainBreakdown(
            List<Pattern> allPatterns,
            Map<Long, BucketCounter> domainBuckets,
            Map<Long, BucketCounter> subPatternBuckets
    ) {
        Map<Long, Pattern> domains = new LinkedHashMap<>();
        Map<Long, List<PatternBreakdownDto>> subMap = new HashMap<>();

        for (Pattern pattern : allPatterns) {
            if (pattern.getParent() == null) {
                domains.put(pattern.getId(), pattern);
                subMap.putIfAbsent(pattern.getId(), new ArrayList<>());
            } else {
                BucketCounter counter = subPatternBuckets.getOrDefault(pattern.getId(), new BucketCounter());
                subMap.computeIfAbsent(pattern.getParent().getId(), k -> new ArrayList<>())
                        .add(new PatternBreakdownDto(
                                pattern.getId(),
                                pattern.getName(),
                                pattern.getSlug(),
                                counter.total,
                                counter.solved,
                                counter.mastered,
                                counter.pending()
                        ));
            }
        }

        return domains.values().stream()
                .map(domain -> {
                    BucketCounter counter = domainBuckets.getOrDefault(domain.getId(), new BucketCounter());
                    return new DomainBreakdownDto(
                            domain.getId(),
                            domain.getName(),
                            domain.getSlug(),
                            domain.getLayer(),
                            counter.total,
                            counter.solved,
                            counter.mastered,
                            counter.pending(),
                            subMap.getOrDefault(domain.getId(), List.of())
                    );
                })
                .toList();
    }

    private Map<Long, UserQuestionProgress> loadProgressMap(Long userId) {
        Map<Long, UserQuestionProgress> map = new HashMap<>();
        for (UserQuestionProgress progress : progressRepository.findByUserId(userId)) {
            map.put(progress.getQuestion().getId(), progress);
        }
        return map;
    }

    private <E extends Enum<E>> Map<E, BucketCounter> initEnumBuckets(Class<E> enumType) {
        Map<E, BucketCounter> map = new EnumMap<>(enumType);
        for (E constant : enumType.getEnumConstants()) {
            map.put(constant, new BucketCounter());
        }
        return map;
    }

    private static final class BucketCounter {
        private long total;
        private long solved;
        private long mastered;

        private void record(UserQuestionProgress progress) {
            total++;
            if (progress != null) {
                solved++;
                if (progress.getStatus() == ProgressStatus.MASTERED) {
                    mastered++;
                }
            }
        }

        private long pending() {
            return total - solved;
        }
    }

    record StreakStats(int currentStreak, int longestStreak, boolean solvedToday) {
    }
}
