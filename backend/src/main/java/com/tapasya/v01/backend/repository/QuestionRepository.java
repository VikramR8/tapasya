package com.tapasya.v01.backend.repository;

import com.tapasya.v01.backend.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    Optional<Question> findByExternalKey(String externalKey);

    @Query("""
            SELECT DISTINCT q FROM Question q
            LEFT JOIN FETCH q.patterns p
            LEFT JOIN FETCH p.parent
            ORDER BY q.sheetOrder ASC
            """)
    List<Question> findAllWithPatternsOrderBySheetOrder();

    @Query("""
            SELECT q FROM Question q
            LEFT JOIN FETCH q.patterns p
            LEFT JOIN FETCH p.parent
            WHERE q.externalKey = :externalKey
            """)
    Optional<Question> findByExternalKeyWithPatterns(@Param("externalKey") String externalKey);
}
