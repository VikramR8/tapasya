package com.tapasya.v01.backend.seed;

import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.Pattern;
import com.tapasya.v01.backend.entity.PatternLayer;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.entity.Question;
import com.tapasya.v01.backend.repository.PatternRepository;
import com.tapasya.v01.backend.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.json.JsonMapper;

import java.io.InputStream;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class QuestionDataSeeder implements ApplicationRunner {

    private static final String SEED_FILE = "seed/tapasya_master.json";

    private static final Map<Integer, PatternLayer> DOMAIN_DEFAULT_LAYER = Map.ofEntries(
            Map.entry(1, PatternLayer.CORE),
            Map.entry(2, PatternLayer.CORE),
            Map.entry(3, PatternLayer.CORE),
            Map.entry(4, PatternLayer.CORE),
            Map.entry(5, PatternLayer.CORE),
            Map.entry(6, PatternLayer.CORE),
            Map.entry(7, PatternLayer.CORE),
            Map.entry(8, PatternLayer.INTERVIEW),
            Map.entry(9, PatternLayer.INTERVIEW),
            Map.entry(10, PatternLayer.INTERVIEW),
            Map.entry(11, PatternLayer.INTERVIEW),
            Map.entry(12, PatternLayer.INTERVIEW),
            Map.entry(13, PatternLayer.GOD_TIER),
            Map.entry(14, PatternLayer.GOD_TIER),
            Map.entry(15, PatternLayer.GOD_TIER),
            Map.entry(16, PatternLayer.GOD_TIER)
    );

    private final PatternRepository patternRepository;
    private final QuestionRepository questionRepository;
    private final JsonMapper jsonMapper;
    private final JdbcTemplate jdbcTemplate;
    private final TransactionTemplate transactionTemplate;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        ensureStringColumn("questions", "platform", "VARCHAR(20) NOT NULL");
        ensureStringColumn("questions", "difficulty", "VARCHAR(20) NOT NULL");
        ensureStringColumn("questions", "layer", "VARCHAR(30) NULL");
        ensureStringColumn("patterns", "layer", "VARCHAR(30) NULL");

        ClassPathResource resource = new ClassPathResource(SEED_FILE);
        SeedQuestion[] seedQuestions;
        try (InputStream inputStream = resource.getInputStream()) {
            seedQuestions = jsonMapper.readValue(inputStream, SeedQuestion[].class);
        }

        transactionTemplate.executeWithoutResult(status -> seedMasterQuestions(seedQuestions));
    }

    private void ensureStringColumn(String table, String column, String definition) {
        String dataType = jdbcTemplate.query(
                """
                SELECT DATA_TYPE FROM information_schema.columns
                WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?
                """,
                rs -> rs.next() ? rs.getString(1) : null,
                table,
                column
        );
        if ("enum".equalsIgnoreCase(dataType)) {
            jdbcTemplate.execute("ALTER TABLE " + table + " MODIFY COLUMN " + column + " " + definition);
            log.info("Migrated {}.{} from ENUM to {}", table, column, definition);
        }
    }

    private void seedMasterQuestions(SeedQuestion[] seedQuestions) {

        Map<String, Pattern> patternCache = new HashMap<>();
        for (Pattern existing : patternRepository.findAll()) {
            patternCache.put(existing.getSlug(), existing);
        }

        Map<String, Question> questionCache = new HashMap<>();
        for (Question existing : questionRepository.findAllWithPatternsOrderBySheetOrder()) {
            questionCache.put(existing.getExternalKey(), existing);
        }

        Map<String, Integer> subPatternCounters = new HashMap<>();
        Set<String> activePatternSlugs = new HashSet<>();
        int inserted = 0;
        int updated = 0;
        int unchanged = 0;

        for (SeedQuestion item : seedQuestions) {
            PatternLayer itemLayer = PatternLayer.valueOf(item.layer());
            PatternLayer domainLayer = DOMAIN_DEFAULT_LAYER.getOrDefault(item.domainOrder(), itemLayer);

            String domainSlug = toSlug(item.domain());
            Pattern domain = getOrUpdatePattern(
                    patternCache,
                    domainSlug,
                    item.domain(),
                    null,
                    domainLayer,
                    item.domainOrder()
            );
            activePatternSlugs.add(domainSlug);

            String subSlug = domainSlug + "--" + toSlug(item.pattern());
            Pattern subPattern = patternCache.get(subSlug);
            if (!subPatternCounters.containsKey(subSlug)) {
                int countInDomain = 0;
                String prefix = domainSlug + "--";
                for (String key : subPatternCounters.keySet()) {
                    if (key.startsWith(prefix)) {
                        countInDomain++;
                    }
                }
                int nextSubOrder = countInDomain + 1;
                subPatternCounters.put(subSlug, nextSubOrder);
                subPattern = getOrUpdatePattern(
                        patternCache,
                        subSlug,
                        item.pattern(),
                        domain,
                        itemLayer,
                        nextSubOrder
                );
            } else if (subPattern == null) {
                subPattern = getOrUpdatePattern(
                        patternCache,
                        subSlug,
                        item.pattern(),
                        domain,
                        itemLayer,
                        subPatternCounters.get(subSlug)
                );
            }
            activePatternSlugs.add(subSlug);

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
                        .keyTrick(item.keyTrick())
                        .layer(itemLayer)
                        .sheetOrder(item.sheetOrder())
                        .patterns(new HashSet<>(Set.of(subPattern)))
                        .build();
                questionRepository.save(question);
                questionCache.put(item.externalKey(), question);
                inserted++;
            } else if (applyUpdatesIfNeeded(existing, item, platform, difficulty, itemLayer, subPattern)) {
                questionRepository.save(existing);
                updated++;
            } else {
                unchanged++;
            }
        }

        // Flush question_patterns updates before pruning obsolete patterns from the old 11-domain schema
        questionRepository.flush();

        int pruned = pruneUnusedPatterns(activePatternSlugs);

        log.info(
                "Tapasya master seed complete: {} questions ({} inserted, {} updated, {} unchanged), {} active patterns ({} legacy pruned).",
                seedQuestions.length,
                inserted,
                updated,
                unchanged,
                activePatternSlugs.size(),
                pruned
        );
    }

    private Pattern getOrUpdatePattern(
            Map<String, Pattern> cache,
            String slug,
            String name,
            Pattern parent,
            PatternLayer layer,
            int displayOrder
    ) {
        Pattern cached = cache.get(slug);
        if (cached != null) {
            boolean changed = false;
            if (!Objects.equals(cached.getName(), name)) {
                cached.setName(name);
                changed = true;
            }
            Long currentParentId = cached.getParent() != null ? cached.getParent().getId() : null;
            Long nextParentId = parent != null ? parent.getId() : null;
            if (!Objects.equals(currentParentId, nextParentId)) {
                cached.setParent(parent);
                changed = true;
            }
            if (cached.getLayer() != layer) {
                cached.setLayer(layer);
                changed = true;
            }
            if (!Objects.equals(cached.getDisplayOrder(), displayOrder)) {
                cached.setDisplayOrder(displayOrder);
                changed = true;
            }
            return changed ? patternRepository.save(cached) : cached;
        }
        Pattern created = patternRepository.save(
                Pattern.builder()
                        .name(name)
                        .slug(slug)
                        .parent(parent)
                        .layer(layer)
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
            PatternLayer layer,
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
        if (!Objects.equals(existing.getKeyTrick(), item.keyTrick())) {
            existing.setKeyTrick(item.keyTrick());
            changed = true;
        }
        if (existing.getLayer() != layer) {
            existing.setLayer(layer);
            changed = true;
        }
        if (!Objects.equals(existing.getSheetOrder(), item.sheetOrder())) {
            existing.setSheetOrder(item.sheetOrder());
            changed = true;
        }
        if (existing.getPatterns().size() != 1 || !existing.getPatterns().contains(subPattern)) {
            existing.getPatterns().clear();
            existing.getPatterns().add(subPattern);
            changed = true;
        }

        return changed;
    }

    private int pruneUnusedPatterns(Set<String> activeSlugs) {
        List<Pattern> all = patternRepository.findAll();
        List<Pattern> obsoleteChildren = all.stream()
                .filter(p -> p.getParent() != null && !activeSlugs.contains(p.getSlug()))
                .toList();
        if (!obsoleteChildren.isEmpty()) {
            patternRepository.deleteAll(obsoleteChildren);
            patternRepository.flush();
        }
        List<Pattern> obsoleteParents = all.stream()
                .filter(p -> p.getParent() == null && !activeSlugs.contains(p.getSlug()))
                .toList();
        if (!obsoleteParents.isEmpty()) {
            patternRepository.deleteAll(obsoleteParents);
            patternRepository.flush();
        }
        return obsoleteChildren.size() + obsoleteParents.size();
    }

    private String toSlug(String value) {
        return value.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }

    private record SeedQuestion(
            String externalKey,
            int domainOrder,
            String domain,
            String layer,
            String pattern,
            String title,
            String platform,
            String difficulty,
            String problemUrl,
            String keyTrick,
            int sheetOrder
    ) {
    }
}
