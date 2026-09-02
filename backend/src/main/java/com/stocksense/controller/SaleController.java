package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.dto.SaleRequest;
import com.stocksense.entity.Sale;
import com.stocksense.service.SaleService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    private final SaleService saleService;

    public SaleController(SaleService saleService) {
        this.saleService = saleService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Sale>>> getAllSales() {
        return ResponseEntity.ok(ApiResponse.success(saleService.getAllSales()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Sale>> getSaleById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(saleService.getSaleById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF')")
    public ResponseEntity<ApiResponse<Sale>> processSale(@Valid @RequestBody SaleRequest request, Authentication authentication) {
        String performingUser = authentication != null ? authentication.getName() : "SALES_STAFF";
        return ResponseEntity.ok(ApiResponse.success("Sale completed successfully", saleService.processSale(request, performingUser)));
    }
}
