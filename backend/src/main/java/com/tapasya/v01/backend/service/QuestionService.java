package com.tapasya.v01.backend.service;

import com.tapasya.v01.backend.dto.question.DisplayStatus;
import com.tapasya.v01.backend.dto.question.DomainPatternsResponse;
import com.tapasya.v01.backend.dto.question.PatternSummaryDto;
import com.tapasya.v01.backend.dto.question.QuestionResponse;
import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Pattern;
import com.tapasya.v01.backend.entity.Platform;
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

    public List<QuestionResponse> getQuestions(
            Long userId,
            String domainSlug,
            String patternSlug,
            Difficulty difficulty,
            Platform platform,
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
            DisplayStatus status,
            String search
    ) {
        if (difficulty != null && question.getDifficulty() != difficulty) {
            return false;
        }
        if (platform != null && question.getPlatform() != platform) {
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
}
