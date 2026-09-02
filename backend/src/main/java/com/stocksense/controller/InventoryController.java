package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.dto.StockAdjustmentRequest;
import com.stocksense.entity.Inventory;
import com.stocksense.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Inventory>>> getAllInventory() {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getAllInventory()));
    }

    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<ApiResponse<List<Inventory>>> getInventoryByWarehouse(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getInventoryByWarehouse(warehouseId)));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<Inventory>>> getInventoryByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getInventoryByProduct(productId)));
    }

    @PostMapping("/adjust")
    @PreAuthorize("hasAnyRole('ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF')")
    public ResponseEntity<ApiResponse<Inventory>> adjustStock(@Valid @RequestBody StockAdjustmentRequest request, Authentication authentication) {
        String performingUser = authentication != null ? authentication.getName() : "SYSTEM";
        return ResponseEntity.ok(ApiResponse.success("Stock adjusted successfully", inventoryService.adjustStock(request, performingUser)));
    }
}
