package com.stocksense.service;

import com.stocksense.dto.StockTransferRequest;
import com.stocksense.entity.*;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.InsufficientStockException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class TransferService {

    private final StockTransferRepository stockTransferRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;
    private final InventoryRepository inventoryRepository;
    private final StockMovementRepository stockMovementRepository;
    private final AuditLogService auditLogService;
    private final AlertService alertService;

    public TransferService(StockTransferRepository stockTransferRepository, ProductRepository productRepository,
                           WarehouseRepository warehouseRepository, InventoryRepository inventoryRepository,
                           StockMovementRepository stockMovementRepository, AuditLogService auditLogService,
                           AlertService alertService) {
        this.stockTransferRepository = stockTransferRepository;
        this.productRepository = productRepository;
        this.warehouseRepository = warehouseRepository;
        this.inventoryRepository = inventoryRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.auditLogService = auditLogService;
        this.alertService = alertService;
    }

    public List<StockTransfer> getAllTransfers() {
        return stockTransferRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public StockTransfer transferStock(StockTransferRequest request, String performingUser) {
        if (Objects.equals(request.getSourceWarehouseId(), request.getDestinationWarehouseId())) {
            throw new BadRequestException("Source and destination warehouses cannot be identical.");
        }

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        Warehouse sourceWarehouse = warehouseRepository.findById(request.getSourceWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Source Warehouse not found with id: " + request.getSourceWarehouseId()));

        Warehouse destWarehouse = warehouseRepository.findById(request.getDestinationWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Destination Warehouse not found with id: " + request.getDestinationWarehouseId()));

        // Source inventory lock & check
        Inventory sourceInventory = inventoryRepository.findByProductIdAndWarehouseIdForUpdate(product.getId(), sourceWarehouse.getId())
                .orElseThrow(() -> new InsufficientStockException("No stock found for product '" + product.getName() + "' in source warehouse '" + sourceWarehouse.getName() + "'."));

        if (sourceInventory.getAvailableQuantity() < request.getQuantity()) {
            throw new InsufficientStockException(
                    "Insufficient stock in source warehouse '" + sourceWarehouse.getName() + "'. Available: " + sourceInventory.getAvailableQuantity() + ", Requested: " + request.getQuantity()
            );
        }

        // Deduct source
        sourceInventory.setQuantity(sourceInventory.getQuantity() - request.getQuantity());
        inventoryRepository.save(sourceInventory);

        // Add destination
        Optional<Inventory> destInventoryOpt = inventoryRepository.findByProductIdAndWarehouseId(product.getId(), destWarehouse.getId());
        Inventory destInventory;
        if (destInventoryOpt.isPresent()) {
            destInventory = destInventoryOpt.get();
            destInventory.setQuantity(destInventory.getQuantity() + request.getQuantity());
        } else {
            destInventory = new Inventory(product, destWarehouse, null, request.getQuantity(), 0);
        }
        inventoryRepository.save(destInventory);

        // Record stock movements
        StockTransfer transfer = new StockTransfer(product, sourceWarehouse, destWarehouse, request.getQuantity(), "COMPLETED", performingUser);
        StockTransfer savedTransfer = stockTransferRepository.save(transfer);

        StockMovement outMovement = new StockMovement(
                product, sourceWarehouse, MovementType.TRANSFER_OUT, request.getQuantity(), "STOCK_TRANSFER", savedTransfer.getId(),
                "Transfer to " + destWarehouse.getName(), performingUser
        );
        stockMovementRepository.save(outMovement);

        StockMovement inMovement = new StockMovement(
                product, destWarehouse, MovementType.TRANSFER_IN, request.getQuantity(), "STOCK_TRANSFER", savedTransfer.getId(),
                "Transfer from " + sourceWarehouse.getName(), performingUser
        );
        stockMovementRepository.save(inMovement);

        alertService.checkAndCreateStockAlerts(product, sourceWarehouse, sourceInventory.getAvailableQuantity());
        alertService.checkAndCreateStockAlerts(product, destWarehouse, destInventory.getAvailableQuantity());

        auditLogService.logAction(null, performingUser, "STOCK_TRANSFER", "StockTransfer", savedTransfer.getId(), null,
                "Transferred " + request.getQuantity() + "x " + product.getName() + " from " + sourceWarehouse.getName() + " to " + destWarehouse.getName());

        return savedTransfer;
    }
}
