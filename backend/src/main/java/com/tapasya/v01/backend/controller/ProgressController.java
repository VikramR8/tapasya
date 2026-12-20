package com.tapasya.v01.backend.controller;

import com.tapasya.v01.backend.dto.progress.LogAttemptRequest;
import com.tapasya.v01.backend.dto.progress.RevisionQueueResponse;
import com.tapasya.v01.backend.dto.progress.UpdateNotesRequest;
import com.tapasya.v01.backend.dto.question.QuestionResponse;
import com.tapasya.v01.backend.security.UserPrincipal;
import com.tapasya.v01.backend.service.ProgressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private final ProgressService progressService;

    @PostMapping("/{externalKey}/attempt")
    public ResponseEntity<QuestionResponse> logAttempt(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String externalKey,
            @Valid @RequestBody LogAttemptRequest request
    ) {
        return ResponseEntity.ok(progressService.logAttempt(principal.getId(), externalKey, request));
    }

    @PatchMapping("/{externalKey}/notes")
    public ResponseEntity<QuestionResponse> updateNotes(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String externalKey,
            @Valid @RequestBody UpdateNotesRequest request
    ) {
        return ResponseEntity.ok(progressService.updateNotes(principal.getId(), externalKey, request));
    }

    @DeleteMapping("/{externalKey}")
    public ResponseEntity<Void> resetProgress(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String externalKey
    ) {
        progressService.resetProgress(principal.getId(), externalKey);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/revisions")
    public ResponseEntity<RevisionQueueResponse> getRevisions(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(progressService.getRevisionQueue(principal.getId()));
    }
}
