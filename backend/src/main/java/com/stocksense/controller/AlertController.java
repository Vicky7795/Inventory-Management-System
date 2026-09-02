package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.entity.Alert;
import com.stocksense.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Alert>>> getAllAlerts() {
        return ResponseEntity.ok(ApiResponse.success(alertService.getAllAlerts()));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<Alert>>> getActiveAlerts() {
        return ResponseEntity.ok(ApiResponse.success(alertService.getActiveAlerts()));
    }

    @PatchMapping("/{id}/resolve")
    public ResponseEntity<ApiResponse<Alert>> resolveAlert(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Alert resolved", alertService.resolveAlert(id)));
    }
}
