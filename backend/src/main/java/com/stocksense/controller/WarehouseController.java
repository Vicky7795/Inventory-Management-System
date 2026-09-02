package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.entity.Warehouse;
import com.stocksense.entity.WarehouseLocation;
import com.stocksense.service.WarehouseService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/warehouses")
public class WarehouseController {

    private final WarehouseService warehouseService;

    public WarehouseController(WarehouseService warehouseService) {
        this.warehouseService = warehouseService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Warehouse>>> getAllWarehouses() {
        return ResponseEntity.ok(ApiResponse.success(warehouseService.getAllWarehouses()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Warehouse>> getWarehouseById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(warehouseService.getWarehouseById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INVENTORY_MANAGER')")
    public ResponseEntity<ApiResponse<Warehouse>> createWarehouse(@Valid @RequestBody Warehouse warehouse, Authentication authentication) {
        String performingUser = authentication != null ? authentication.getName() : "SYSTEM";
        return ResponseEntity.ok(ApiResponse.success("Warehouse created successfully", warehouseService.createWarehouse(warehouse, performingUser)));
    }

    @GetMapping("/{id}/locations")
    public ResponseEntity<ApiResponse<List<WarehouseLocation>>> getWarehouseLocations(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(warehouseService.getLocationsByWarehouseId(id)));
    }

    @PostMapping("/{id}/locations")
    @PreAuthorize("hasAnyRole('ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF')")
    public ResponseEntity<ApiResponse<WarehouseLocation>> createLocation(@PathVariable Long id, @RequestBody Map<String, String> body, Authentication authentication) {
        String performingUser = authentication != null ? authentication.getName() : "SYSTEM";
        String rack = body.get("rack");
        String shelf = body.get("shelf");
        String bin = body.get("bin");
        return ResponseEntity.ok(ApiResponse.success("Warehouse location created", warehouseService.createLocation(id, rack, shelf, bin, performingUser)));
    }
}
