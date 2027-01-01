package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.dto.question.DisplayStatus;
import com.tapasya.v01.backend.dto.question.DomainPatternsResponse;
import com.tapasya.v01.backend.dto.question.PatternSummaryDto;
import com.tapasya.v01.backend.dto.question.QuestionResponse;
import com.tapasya.v01.backend.dto.topic.TopicDetailResponse;
import com.tapasya.v01.backend.dto.topic.TopicSummaryResponse;
import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Pattern;
import com.tapasya.v01.backend.entity.PatternLayer;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.entity.ProgressStatus;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.entity.UserQuestionProgress;
import com.tapasya.v01.backend.exception.ResourceNotFoundException;
import com.tapasya.v01.backend.repository.PatternRepository;
import com.tapasya.v01.backend.repository.QuestionRepository;
import com.tapasya.v01.backend.repository.UserQuestionProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class QuestionService {

    private final PatternRepository patternRepository;
    private final QuestionRepository questionRepository;
    private final UserQuestionProgressRepository progressRepository;

    public List<DomainPatternsResponse> getDomainsWithPatterns() {
        List<Pattern> allPatterns = patternRepository.findAllWithParentOrderByDisplayOrder();
        List<Question> allQuestions = questionRepository.findAllWithPatternsOrderBySheetOrder();

        Map<Long, Long> subPatternQuestionCounts = new HashMap<>();
        Map<Long, Set<Long>> domainUniqueQuestions = new HashMap<>();

        for (Question question : allQuestions) {
            for (Pattern tag : question.getPatterns()) {
                subPatternQuestionCounts.merge(tag.getId(), 1L, Long::sum);
                Long domainId = tag.getParent() != null ? tag.getParent().getId() : tag.getId();
                domainUniqueQuestions
                        .computeIfAbsent(domainId, k -> new HashSet<>())
                        .add(question.getId());
            }
        }

        Map<Long, Pattern> domainsById = new LinkedHashMap<>();
        Map<Long, List<PatternSummaryDto>> subPatternsByDomain = new HashMap<>();

        for (Pattern pattern : allPatterns) {
            if (pattern.getParent() == null) {
                domainsById.put(pattern.getId(), pattern);
                subPatternsByDomain.putIfAbsent(pattern.getId(), new ArrayList<>());
            } else {
                Long parentId = pattern.getParent().getId();
                subPatternsByDomain
                        .computeIfAbsent(parentId, k -> new ArrayList<>())
                        .add(new PatternSummaryDto(
                                pattern.getId(),
                                pattern.getName(),
                                pattern.getSlug(),
                                pattern.getDisplayOrder(),
                                subPatternQuestionCounts.getOrDefault(pattern.getId(), 0L)
                        ));
            }
        }

        return domainsById.values().stream()
                .map(domain -> new DomainPatternsResponse(
                        domain.getId(),
                        domain.getName(),
                        domain.getSlug(),
                        domain.getDisplayOrder(),
                        domainUniqueQuestions.getOrDefault(domain.getId(), Set.of()).size(),
                        subPatternsByDomain.getOrDefault(domain.getId(), List.of())
                ))
                .toList();
    }

    public List<TopicSummaryResponse> getTopics(Long userId) {
        List<Pattern> allPatterns = patternRepository.findAllWithParentOrderByDisplayOrder();
        List<Question> allQuestions = questionRepository.findAllWithPatternsOrderBySheetOrder();
        Map<Long, UserQuestionProgress> progressMap = loadProgressMap(userId);

        Map<Long, Pattern> domainsById = new LinkedHashMap<>();
        Map<Long, Integer> subPatternCounts = new HashMap<>();
        for (Pattern pattern : allPatterns) {
            if (pattern.getParent() == null) {
                domainsById.put(pattern.getId(), pattern);
            } else {
                subPatternCounts.merge(pattern.getParent().getId(), 1, Integer::sum);
            }
        }

        Map<Long, TopicStats> statsByDomain = new HashMap<>();
        Map<Long, Set<Long>> seenByDomain = new HashMap<>();

        for (Question question : allQuestions) {
            UserQuestionProgress progress = progressMap.get(question.getId());
            for (Pattern tag : question.getPatterns()) {
                Long domainId = tag.getParent() != null ? tag.getParent().getId() : tag.getId();
                Set<Long> seen = seenByDomain.computeIfAbsent(domainId, k -> new HashSet<>());
                if (seen.add(question.getId())) {
                    statsByDomain.computeIfAbsent(domainId, k -> new TopicStats()).record(question, progress);
                }
            }
        }

        return domainsById.values().stream()
                .map(domain -> toTopicSummary(
                        domain,
                        statsByDomain.getOrDefault(domain.getId(), new TopicStats()),
                        subPatternCounts.getOrDefault(domain.getId(), 0)
                ))
                .toList();
    }

    public TopicDetailResponse getTopicDetail(Long userId, String slug) {
        String normalizedSlug = slug.trim().toLowerCase(Locale.ROOT);
        List<Pattern> allPatterns = patternRepository.findAllWithParentOrderByDisplayOrder();
        List<Question> allQuestions = questionRepository.findAllWithPatternsOrderBySheetOrder();
        Map<Long, UserQuestionProgress> progressMap = loadProgressMap(userId);

        List<Pattern> domains = allPatterns.stream()
                .filter(p -> p.getParent() == null)
                .toList();

        int targetIndex = -1;
        for (int i = 0; i < domains.size(); i++) {
            if (domains.get(i).getSlug().equalsIgnoreCase(normalizedSlug)) {
                targetIndex = i;
                break;
            }
        }
        if (targetIndex < 0) {
            throw new ResourceNotFoundException("Topic not found: " + slug);
        }

        Pattern domain = domains.get(targetIndex);
        List<Pattern> subPatterns = allPatterns.stream()
                .filter(p -> p.getParent() != null && p.getParent().getId().equals(domain.getId()))
                .sorted(Comparator.comparingInt(Pattern::getDisplayOrder))
                .toList();

        Map<Long, List<Question>> questionsBySub = new LinkedHashMap<>();
        for (Pattern sub : subPatterns) {
            questionsBySub.put(sub.getId(), new ArrayList<>());
        }

        TopicStats topicStats = new TopicStats();
        Set<Long> seenInTopic = new HashSet<>();

        for (Question question : allQuestions) {
            for (Pattern tag : question.getPatterns()) {
                if (questionsBySub.containsKey(tag.getId())) {
                    questionsBySub.get(tag.getId()).add(question);
                    if (seenInTopic.add(question.getId())) {
                        topicStats.record(question, progressMap.get(question.getId()));
                    }
                }
            }
        }

        List<TopicDetailResponse.TopicSubPatternGroup> groups = new ArrayList<>();
        for (Pattern sub : subPatterns) {
            List<Question> subQuestions = questionsBySub.getOrDefault(sub.getId(), List.of());
            TopicStats subStats = new TopicStats();
            List<QuestionResponse> questionResponses = new ArrayList<>(subQuestions.size());
            for (Question q : subQuestions) {
                UserQuestionProgress p = progressMap.get(q.getId());
                subStats.record(q, p);
                questionResponses.add(QuestionResponse.from(q, p));
            }
            groups.add(new TopicDetailResponse.TopicSubPatternGroup(
                    sub.getId(),
                    sub.getName(),
                    sub.getSlug(),
                    sub.getLayer(),
                    sub.getDisplayOrder(),
                    subStats.total,
                    subStats.solved,
                    subStats.mastered,
                    subStats.solved - subStats.mastered,
                    subStats.total - subStats.solved,
                    roundPct(subStats.solved, subStats.total),
                    questionResponses
            ));
        }

        TopicDetailResponse.TopicNavRef prev = targetIndex > 0
                ? toNavRef(domains.get(targetIndex - 1))
                : null;
        TopicDetailResponse.TopicNavRef next = targetIndex + 1 < domains.size()
                ? toNavRef(domains.get(targetIndex + 1))
                : null;

        return new TopicDetailResponse(
                toTopicSummary(domain, topicStats, subPatterns.size()),
                groups,
                prev,
                next
        );
    }

    public List<QuestionResponse> getQuestions(
            Long userId,
            String domainSlug,
            String patternSlug,
            Difficulty difficulty,
            Platform platform,
            PatternLayer layer,
            DisplayStatus status,
            String search
    ) {
        List<Question> questions = questionRepository.findAllWithPatternsOrderBySheetOrder();
        Map<Long, UserQuestionProgress> progressByQuestionId = loadProgressMap(userId);

        String normalizedDomain = normalizeFilter(domainSlug);
        String normalizedPattern = normalizeFilter(patternSlug);
        String normalizedSearch = normalizeFilter(search);

        return questions.stream()
                .filter(q -> matchesFilters(
                        q,
                        progressByQuestionId.get(q.getId()),
                        normalizedDomain,
                        normalizedPattern,
                        difficulty,
                        platform,
                        layer,
                        status,
                        normalizedSearch
                ))
                .map(q -> QuestionResponse.from(q, progressByQuestionId.get(q.getId())))
                .toList();
    }

    public QuestionResponse getQuestionByExternalKey(Long userId, String externalKey) {
        String normalizedKey = externalKey.trim().toUpperCase(Locale.ROOT);
        Question question = questionRepository.findByExternalKeyWithPatterns(normalizedKey)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + normalizedKey));

        UserQuestionProgress progress = progressRepository
                .findByUserIdAndQuestionId(userId, question.getId())
                .orElse(null);

        return QuestionResponse.from(question, progress);
    }

    private TopicSummaryResponse toTopicSummary(Pattern domain, TopicStats stats, int subPatternCount) {
        return new TopicSummaryResponse(
                domain.getId(),
                domain.getDisplayOrder(),
                domain.getName(),
                domain.getSlug(),
                domain.getLayer(),
                stats.total,
                stats.solved,
                stats.mastered,
                stats.solved - stats.mastered,
                stats.total - stats.solved,
                roundPct(stats.solved, stats.total),
                stats.easyCount,
                stats.mediumCount,
                stats.hardCount,
                stats.masterCount,
                subPatternCount
        );
    }

    private TopicDetailResponse.TopicNavRef toNavRef(Pattern domain) {
        return new TopicDetailResponse.TopicNavRef(
                domain.getDisplayOrder(),
                domain.getName(),
                domain.getSlug()
        );
    }

    private double roundPct(long solved, long total) {
        if (total == 0) {
            return 0.0;
        }
        return Math.round((solved * 1000.0) / total) / 10.0;
    }

    private Map<Long, UserQuestionProgress> loadProgressMap(Long userId) {
        Map<Long, UserQuestionProgress> map = new HashMap<>();
        for (UserQuestionProgress progress : progressRepository.findByUserId(userId)) {
            map.put(progress.getQuestion().getId(), progress);
        }
        return map;
    }

    private boolean matchesFilters(
            Question question,
            UserQuestionProgress progress,
            String domainSlug,
            String patternSlug,
            Difficulty difficulty,
            Platform platform,
            PatternLayer layer,
            DisplayStatus status,
            String search
    ) {
        if (difficulty != null && question.getDifficulty() != difficulty) {
            return false;
        }
        if (platform != null && question.getPlatform() != platform) {
            return false;
        }
        if (layer != null && question.getLayer() != layer) {
            return false;
        }
        if (status != null && QuestionResponse.toDisplayStatus(progress) != status) {
            return false;
        }
        if (domainSlug != null && !matchesDomain(question, domainSlug)) {
            return false;
        }
        if (patternSlug != null && !matchesPattern(question, patternSlug)) {
            return false;
        }
        if (search != null) {
            String titleLower = question.getTitle().toLowerCase(Locale.ROOT);
            String keyLower = question.getExternalKey().toLowerCase(Locale.ROOT);
            if (!titleLower.contains(search) && !keyLower.contains(search)) {
                return false;
            }
        }
        return true;
    }

    private boolean matchesDomain(Question question, String domainSlug) {
        return question.getPatterns().stream().anyMatch(tag -> {
            Pattern domain = tag.getParent() != null ? tag.getParent() : tag;
            return domain.getSlug().equalsIgnoreCase(domainSlug);
        });
    }

    private boolean matchesPattern(Question question, String patternSlug) {
        return question.getPatterns().stream()
                .anyMatch(tag -> tag.getSlug().equalsIgnoreCase(patternSlug));
    }

    private String normalizeFilter(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static final class TopicStats {
        private long total;
        private long solved;
        private long mastered;
        private long easyCount;
        private long mediumCount;
        private long hardCount;
        private long masterCount;

        private void record(Question q, UserQuestionProgress progress) {
            total++;
            if (progress != null) {
                solved++;
                if (progress.getStatus() == ProgressStatus.MASTERED) {
                    mastered++;
                }
            }
            switch (q.getDifficulty()) {
                case EASY -> easyCount++;
                case MEDIUM -> mediumCount++;
                case HARD -> hardCount++;
                case MASTER -> masterCount++;
            }
        }
    }
}
