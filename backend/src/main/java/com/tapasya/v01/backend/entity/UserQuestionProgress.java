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
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(
        name = "user_question_progress",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_question_progress_user_question",
                        columnNames = {"user_id", "question_id"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_progress_user_status_next_rev",
                        columnList = "user_id, status, next_revision_at"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserQuestionProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "user_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_progress_user")
    )
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "question_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_progress_question")
    )
    private Question question;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProgressStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "last_solve_mode", nullable = false, length = 20)
    private SolveMode lastSolveMode;

    @Column(name = "independent_streak", nullable = false)
    @Builder.Default
    private Integer independentStreak = 0;

    @Column(name = "total_attempts", nullable = false)
    @Builder.Default
    private Integer totalAttempts = 1;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "first_solved_at", nullable = false, updatable = false)
    private Instant firstSolvedAt;

    @Column(name = "last_solved_at", nullable = false)
    private Instant lastSolvedAt;

    @Column(name = "next_revision_at")
    private LocalDate nextRevisionAt;

    @Column(name = "mastered_at")
    private Instant masteredAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.firstSolvedAt == null) {
            this.firstSolvedAt = now;
        }
        if (this.lastSolvedAt == null) {
            this.lastSolvedAt = now;
        }
        if (this.independentStreak == null) {
            this.independentStreak = 0;
        }
        if (this.totalAttempts == null) {
            this.totalAttempts = 1;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
