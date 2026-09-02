package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.entity.StockMovement;
import com.stocksense.service.InventoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory/movements")
public class StockMovementController {

    private final InventoryService inventoryService;

    public StockMovementController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<StockMovement>>> getAllMovements() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getAllMovements()));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<StockMovement>>> getMovementsByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getMovementsByProduct(productId)));
    }
}
