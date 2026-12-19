package com.tapasya.v01.backend.seed;

import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Pattern;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.repository.PatternRepository;
import com.tapasya.v01.backend.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

import java.io.InputStream;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class QuestionDataSeeder implements ApplicationRunner {

    private static final String SEED_FILE = "seed/tapasya_350.json";

    private final PatternRepository patternRepository;
    private final QuestionRepository questionRepository;
    private final JsonMapper jsonMapper;

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        ClassPathResource resource = new ClassPathResource(SEED_FILE);
        SeedQuestion[] seedQuestions;
        try (InputStream inputStream = resource.getInputStream()) {
            seedQuestions = jsonMapper.readValue(inputStream, SeedQuestion[].class);
        }

        Map<String, Pattern> patternCache = new HashMap<>();
        for (Pattern existing : patternRepository.findAll()) {
            patternCache.put(existing.getSlug(), existing);
        }

        Map<String, Question> questionCache = new HashMap<>();
        for (Question existing : questionRepository.findAll()) {
            questionCache.put(existing.getExternalKey(), existing);
        }

        Map<String, Integer> subPatternCounters = new HashMap<>();
        int inserted = 0;
        int updated = 0;
        int unchanged = 0;

        for (SeedQuestion item : seedQuestions) {
            String domainSlug = toSlug(item.domain());
            Pattern domain = getOrCreatePattern(
                    patternCache,
                    domainSlug,
                    item.domain(),
                    null,
                    item.domainOrder()
            );

            String subSlug = domainSlug + "--" + toSlug(item.pattern());
            Pattern subPattern = patternCache.get(subSlug);
            if (subPattern == null) {
                int nextSubOrder = subPatternCounters.merge(domainSlug, 1, Integer::sum);
                subPattern = getOrCreatePattern(
                        patternCache,
                        subSlug,
                        item.pattern(),
                        domain,
                        nextSubOrder
                );
            }

            Platform platform = Platform.valueOf(item.platform());
            Difficulty difficulty = Difficulty.valueOf(item.difficulty());

            Question existing = questionCache.get(item.externalKey());
            if (existing == null) {
                Question question = Question.builder()
                        .externalKey(item.externalKey())
                        .title(item.title())
                        .platform(platform)
                        .difficulty(difficulty)
                        .problemUrl(item.problemUrl())
                        .sheetOrder(item.sheetOrder())
                        .patterns(new HashSet<>(Set.of(subPattern)))
                        .build();
                questionRepository.save(question);
                questionCache.put(item.externalKey(), question);
                inserted++;
            } else if (applyUpdatesIfNeeded(existing, item, platform, difficulty, subPattern)) {
                questionRepository.save(existing);
                updated++;
            } else {
                unchanged++;
            }
        }

        log.info(
                "Tapasya seed complete: {} questions ({} inserted, {} updated, {} unchanged), {} patterns total.",
                seedQuestions.length,
                inserted,
                updated,
                unchanged,
                patternCache.size()
        );
    }

    private Pattern getOrCreatePattern(
            Map<String, Pattern> cache,
            String slug,
            String name,
            Pattern parent,
            int displayOrder
    ) {
        Pattern cached = cache.get(slug);
        if (cached != null) {
            return cached;
        }
        Pattern created = patternRepository.save(
                Pattern.builder()
                        .name(name)
                        .slug(slug)
                        .parent(parent)
                        .displayOrder(displayOrder)
                        .build()
        );
        cache.put(slug, created);
        return created;
    }

    private boolean applyUpdatesIfNeeded(
            Question existing,
            SeedQuestion item,
            Platform platform,
            Difficulty difficulty,
            Pattern subPattern
    ) {
        boolean changed = false;

        if (!Objects.equals(existing.getTitle(), item.title())) {
            existing.setTitle(item.title());
            changed = true;
        }
        if (existing.getPlatform() != platform) {
            existing.setPlatform(platform);
            changed = true;
        }
        if (existing.getDifficulty() != difficulty) {
            existing.setDifficulty(difficulty);
            changed = true;
        }
        if (!Objects.equals(existing.getProblemUrl(), item.problemUrl())) {
            existing.setProblemUrl(item.problemUrl());
            changed = true;
        }
        if (!Objects.equals(existing.getSheetOrder(), item.sheetOrder())) {
            existing.setSheetOrder(item.sheetOrder());
            changed = true;
        }
        if (!existing.getPatterns().contains(subPattern)) {
            existing.getPatterns().add(subPattern);
            changed = true;
        }

        return changed;
    }

    private String toSlug(String value) {
        String slug = value.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        return slug;
    }

    private record SeedQuestion(
            String externalKey,
            int domainOrder,
            String domain,
            String pattern,
            String title,
            String platform,
            String difficulty,
            String problemUrl,
            int sheetOrder
    ) {
    }
}
