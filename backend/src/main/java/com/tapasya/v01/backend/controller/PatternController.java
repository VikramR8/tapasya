package com.tapasya.v01.backend.controller;

import com.tapasya.v01.backend.dto.question.DomainPatternsResponse;
import com.tapasya.v01.backend.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/patterns")
@RequiredArgsConstructor
public class PatternController {

    private final QuestionService questionService;

    @GetMapping
    public ResponseEntity<List<DomainPatternsResponse>> getPatterns() {
        return ResponseEntity.ok(questionService.getDomainsWithPatterns());
    }
}
