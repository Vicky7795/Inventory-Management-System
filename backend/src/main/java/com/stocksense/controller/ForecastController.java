package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.dto.ForecastResponse;
import com.stocksense.dto.InventoryHealthResponse;
import com.stocksense.service.DemandForecastService;
import com.stocksense.service.InventoryHealthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/forecast")
public class ForecastController {

    private final DemandForecastService forecastService;
    private final InventoryHealthService healthService;

    public ForecastController(DemandForecastService forecastService, InventoryHealthService healthService) {
        this.forecastService = forecastService;
        this.healthService = healthService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ForecastResponse>>> getAllForecasts(@RequestParam(required = false, defaultValue = "30") Integer days) {
        return ResponseEntity.ok(ApiResponse.success(forecastService.getAllProductForecasts(days)));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<ForecastResponse>> getProductForecast(@PathVariable Long productId, @RequestParam(required = false, defaultValue = "30") Integer days) {
        return ResponseEntity.ok(ApiResponse.success(forecastService.getForecastForProduct(productId, days)));
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<List<InventoryHealthResponse>>> getAllHealthScores() {
        return ResponseEntity.ok(ApiResponse.success(healthService.getAllHealthScores()));
    }

    @GetMapping("/health/product/{productId}")
    public ResponseEntity<ApiResponse<InventoryHealthResponse>> getProductHealthScore(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success(healthService.getHealthScore(productId)));
    }
}
