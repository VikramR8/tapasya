package com.tapasya.v01.backend.controller;

import com.tapasya.v01.backend.dto.dashboard.DashboardResponse;
import com.tapasya.v01.backend.dto.dashboard.HeatmapResponse;
import com.tapasya.v01.backend.security.UserPrincipal;
import com.tapasya.v01.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.getDashboard(principal.getId()));
    }

    @GetMapping("/heatmap")
    public ResponseEntity<HeatmapResponse> getHeatmap(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "365") int days
    ) {
        return ResponseEntity.ok(dashboardService.getHeatmap(principal.getId(), days));
    }
}
