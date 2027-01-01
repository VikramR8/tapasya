package com.tapasya.v01.backend.controller;

import com.tapasya.v01.backend.dto.topic.TopicDetailResponse;
import com.tapasya.v01.backend.dto.topic.TopicSummaryResponse;
import com.tapasya.v01.backend.security.UserPrincipal;
import com.tapasya.v01.backend.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/topics")
@RequiredArgsConstructor
public class TopicController {

    private final QuestionService questionService;

    @GetMapping
    public ResponseEntity<List<TopicSummaryResponse>> getTopics(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(questionService.getTopics(principal.getId()));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<TopicDetailResponse> getTopicDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String slug
    ) {
        return ResponseEntity.ok(questionService.getTopicDetail(principal.getId(), slug));
    }
}
