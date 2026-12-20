package com.tapasya.v01.backend.repository;

import com.tapasya.v01.backend.entity.Pattern;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface PatternRepository extends JpaRepository<Pattern, Long> {

    Optional<Pattern> findBySlug(String slug);

    List<Pattern> findByParentIsNullOrderByDisplayOrderAsc();

    List<Pattern> findByParentIdOrderByDisplayOrderAsc(Long parentId);

    @Query("""
            SELECT p FROM Pattern p
            LEFT JOIN FETCH p.parent
            ORDER BY p.displayOrder ASC
            """)
    List<Pattern> findAllWithParentOrderByDisplayOrder();
}
