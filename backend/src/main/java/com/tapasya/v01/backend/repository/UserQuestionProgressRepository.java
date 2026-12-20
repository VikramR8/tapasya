package com.tapasya.v01.backend.repository;

import com.tapasya.v01.backend.entity.ProgressStatus;
import com.tapasya.v01.backend.entity.UserQuestionProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface UserQuestionProgressRepository extends JpaRepository<UserQuestionProgress, Long> {

    Optional<UserQuestionProgress> findByUserIdAndQuestionId(Long userId, Long questionId);

    List<UserQuestionProgress> findByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, ProgressStatus status);

    void deleteByUserIdAndQuestionId(Long userId, Long questionId);

    @Query("""
            SELECT DISTINCT p FROM UserQuestionProgress p
            JOIN FETCH p.question q
            LEFT JOIN FETCH q.patterns pt
            LEFT JOIN FETCH pt.parent
            WHERE p.user.id = :userId
              AND p.status <> :excludedStatus
              AND p.nextRevisionAt IS NOT NULL
            ORDER BY p.nextRevisionAt ASC, q.sheetOrder ASC
            """)
    List<UserQuestionProgress> findScheduledRevisions(
            @Param("userId") Long userId,
            @Param("excludedStatus") ProgressStatus excludedStatus
    );

    @Query("""
            SELECT COUNT(p) FROM UserQuestionProgress p
            WHERE p.user.id = :userId
              AND p.status <> :excludedStatus
              AND p.nextRevisionAt IS NOT NULL
              AND p.nextRevisionAt <= :today
            """)
    long countDueForRevision(
            @Param("userId") Long userId,
            @Param("today") LocalDate today,
            @Param("excludedStatus") ProgressStatus excludedStatus
    );
}
