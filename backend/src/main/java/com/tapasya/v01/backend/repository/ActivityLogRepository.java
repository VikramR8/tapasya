package com.tapasya.v01.backend.repository;

import com.tapasya.v01.backend.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

    void deleteByUserIdAndQuestionId(Long userId, Long questionId);

    @Query("""
            SELECT a.activityDate AS activityDate, COUNT(a) AS count
            FROM ActivityLog a
            WHERE a.user.id = :userId
              AND a.activityDate >= :fromDate
              AND a.activityDate <= :toDate
            GROUP BY a.activityDate
            ORDER BY a.activityDate ASC
            """)
    List<DailyActivityProjection> findDailyActivityCounts(
            @Param("userId") Long userId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );

    @Query("""
            SELECT DISTINCT a.activityDate
            FROM ActivityLog a
            WHERE a.user.id = :userId
            ORDER BY a.activityDate DESC
            """)
    List<LocalDate> findDistinctActivityDatesDesc(@Param("userId") Long userId);

    interface DailyActivityProjection {
        LocalDate getActivityDate();

        long getCount();
    }
}
