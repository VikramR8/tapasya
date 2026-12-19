package com.tapasya.v01.backend.repository;

import com.tapasya.v01.backend.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    Optional<Question> findByExternalKey(String externalKey);
}
