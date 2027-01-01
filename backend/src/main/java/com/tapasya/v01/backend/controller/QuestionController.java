package com.tapasya.v01.backend.controller;

import com.tapasya.v01.backend.dto.question.DisplayStatus;
import com.tapasya.v01.backend.dto.question.QuestionResponse;
import com.tapasya.v01.backend.entity.Difficulty;
import com.tapasya.v01.backend.entity.PatternLayer;
import com.tapasya.v01.backend.entity.Platform;
import com.tapasya.v01.backend.security.UserPrincipal;
import com.tapasya.v01.backend.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @GetMapping
    public ResponseEntity<List<QuestionResponse>> getQuestions(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String domain,
            @RequestParam(required = false) String pattern,
            @RequestParam(required = false) Difficulty difficulty,
            @RequestParam(required = false) Platform platform,
            @RequestParam(required = false) PatternLayer layer,
            @RequestParam(required = false) DisplayStatus status,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(questionService.getQuestions(
                principal.getId(),
                domain,
                pattern,
                difficulty,
                platform,
                layer,
                status,
                search
        ));
    }

    @GetMapping("/{externalKey}")
    public ResponseEntity<QuestionResponse> getQuestion(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String externalKey
    ) {
        return ResponseEntity.ok(questionService.getQuestionByExternalKey(principal.getId(), externalKey));
    }
}
