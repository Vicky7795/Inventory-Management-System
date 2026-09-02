package com.stocksense.service;

import com.stocksense.dto.StockAdjustmentRequest;
import com.stocksense.entity.*;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockMovementRepository stockMovementRepository;
    private final AuditLogService auditLogService;
    private final AlertService alertService;

    public InventoryService(InventoryRepository inventoryRepository, ProductRepository productRepository,
                            WarehouseRepository warehouseRepository, StockMovementRepository stockMovementRepository,
                            AuditLogService auditLogService, AlertService alertService) {
        this.inventoryRepository = inventoryRepository;
        this.productRepository = productRepository;
        this.warehouseRepository = warehouseRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.auditLogService = auditLogService;
        this.alertService = alertService;
    }

    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    public List<Inventory> getInventoryByWarehouse(Long warehouseId) {
        return inventoryRepository.findByWarehouseId(warehouseId);
    }

    public List<Inventory> getInventoryByProduct(Long productId) {
        return inventoryRepository.findByProductId(productId);
    }

    @Transactional
    public Inventory adjustStock(StockAdjustmentRequest request, String performingUser) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        Optional<Inventory> inventoryOpt = inventoryRepository.findByProductIdAndWarehouseId(product.getId(), warehouse.getId());
        Inventory inventory;
        int oldQty = 0;

        if (inventoryOpt.isPresent()) {
            inventory = inventoryOpt.get();
            oldQty = inventory.getQuantity();
            inventory.setQuantity(request.getNewQuantity());
        } else {
            inventory = new Inventory(product, warehouse, null, request.getNewQuantity(), 0);
        }

        Inventory saved = inventoryRepository.save(inventory);
        int diff = request.getNewQuantity() - oldQty;

        StockMovement movement = new StockMovement(
                product, warehouse, MovementType.ADJUSTMENT, diff, "ADJUSTMENT", saved.getId(),
                request.getReason() != null ? request.getReason() : "Manual stock adjustment", performingUser
        );
        stockMovementRepository.save(movement);

        alertService.checkAndCreateStockAlerts(product, warehouse, saved.getAvailableQuantity());
        auditLogService.logAction(null, performingUser, "STOCK_ADJUSTMENT", "Inventory", saved.getId(), String.valueOf(oldQty), String.valueOf(request.getNewQuantity()));

        return saved;
    }

    public List<StockMovement> getMovementsByProduct(Long productId) {
        return stockMovementRepository.findByProductIdOrderByCreatedAtDesc(productId);
    }

    public List<StockMovement> getAllMovements() {
        return stockMovementRepository.findAllByOrderByCreatedAtDesc();
    }
}
