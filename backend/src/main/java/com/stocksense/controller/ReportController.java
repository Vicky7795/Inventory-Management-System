package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/inventory")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInventoryReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getInventoryReport()));
    }

    @GetMapping("/sales")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSalesReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getSalesReport()));
    }

    @GetMapping("/purchases")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPurchaseReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getPurchaseReport()));
    }

    @GetMapping("/movements")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStockMovementReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getStockMovementReport()));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLowStockReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getLowStockReport()));
    }

    @GetMapping("/expiry")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getExpiryReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getExpiryReport()));
    }

    @GetMapping("/suppliers")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSupplierReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getSupplierReport()));
    }

    @GetMapping("/valuation")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getValuationReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getInventoryValuationReport()));
    }

    @GetMapping("/fast-moving")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFastMovingReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getFastMovingProductsReport()));
    }

    @GetMapping("/slow-moving")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSlowMovingReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getSlowMovingProductsReport()));
    }
}
