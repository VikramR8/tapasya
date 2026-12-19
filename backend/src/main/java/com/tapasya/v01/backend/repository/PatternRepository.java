package com.tapasya.v01.backend.repository;

import com.tapasya.v01.backend.entity.Pattern;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PatternRepository extends JpaRepository<Pattern, Long> {

    Optional<Pattern> findBySlug(String slug);

    List<Pattern> findByParentIsNullOrderByDisplayOrderAsc();

    List<Pattern> findByParentIdOrderByDisplayOrderAsc(Long parentId);
}
