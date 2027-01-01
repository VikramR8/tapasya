package com.tapasya.v01.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(
        name = "questions",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_questions_external_key", columnNames = "external_key")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "external_key", nullable = false, length = 50)
    private String externalKey;

    @Column(nullable = false, length = 255)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private Platform platform;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private Difficulty difficulty;

    @Column(name = "problem_url", nullable = false, length = 500)
    private String problemUrl;

    @Column(name = "key_trick", length = 500)
    private String keyTrick;

    @Enumerated(EnumType.STRING)
    @Column(name = "layer", length = 30, columnDefinition = "VARCHAR(30)")
    private PatternLayer layer;

    @Column(name = "sheet_order", nullable = false)
    private Integer sheetOrder;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "question_patterns",
            joinColumns = @JoinColumn(
                    name = "question_id",
                    foreignKey = @ForeignKey(name = "fk_question_patterns_question")
            ),
            inverseJoinColumns = @JoinColumn(
                    name = "pattern_id",
                    foreignKey = @ForeignKey(name = "fk_question_patterns_pattern")
            ),
            indexes = {
                    @Index(name = "idx_question_patterns_pattern_id", columnList = "pattern_id")
            }
    )
    @Builder.Default
    private Set<Pattern> patterns = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }
}
