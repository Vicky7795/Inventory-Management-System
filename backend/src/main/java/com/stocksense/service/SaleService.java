package com.stocksense.service;

import com.stocksense.dto.SaleItemRequest;
import com.stocksense.dto.SaleRequest;
import com.stocksense.entity.*;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.InsufficientStockException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class SaleService {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;
    private final InventoryRepository inventoryRepository;
    private final StockMovementRepository stockMovementRepository;
    private final AuditLogService auditLogService;
    private final AlertService alertService;

    public SaleService(SaleRepository saleRepository, ProductRepository productRepository,
                       WarehouseRepository warehouseRepository, InventoryRepository inventoryRepository,
                       StockMovementRepository stockMovementRepository, AuditLogService auditLogService,
                       AlertService alertService) {
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
        this.warehouseRepository = warehouseRepository;
        this.inventoryRepository = inventoryRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.auditLogService = auditLogService;
        this.alertService = alertService;
    }

    public List<Sale> getAllSales() {
        return saleRepository.findAllByOrderByCreatedAtDesc();
    }

    public Sale getSaleById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found with id: " + id));
    }

    @Transactional
    public Sale processSale(SaleRequest request, String performingUser) {
        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        Sale sale = new Sale();
        String invoice = "INV-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        sale.setInvoiceNumber(invoice);
        sale.setCustomerName(request.getCustomerName() != null && !request.getCustomerName().isBlank() ? request.getCustomerName() : "Walk-in Customer");
        sale.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "CASH");
        sale.setSoldBy(performingUser);
        sale.setStatus("COMPLETED");

        BigDecimal totalSaleAmount = BigDecimal.ZERO;

        for (SaleItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new BadRequestException("Product '" + product.getName() + "' is inactive and cannot be sold.");
            }

            // Lock inventory row for update to ensure concurrency protection!
            Inventory inventory = inventoryRepository.findByProductIdAndWarehouseIdForUpdate(product.getId(), warehouse.getId())
                    .orElseThrow(() -> new InsufficientStockException("No inventory found for product '" + product.getName() + "' in warehouse '" + warehouse.getName() + "'."));

            if (inventory.getAvailableQuantity() < itemReq.getQuantity()) {
                throw new InsufficientStockException(
                        "Insufficient stock for '" + product.getName() + "'. Requested: " + itemReq.getQuantity() + ", Available: " + inventory.getAvailableQuantity()
                );
            }

            // Deduct stock
            int newQuantity = inventory.getQuantity() - itemReq.getQuantity();
            if (newQuantity < 0) {
                throw new InsufficientStockException("Inventory level cannot become negative.");
            }

            inventory.setQuantity(newQuantity);
            inventoryRepository.save(inventory);

            // Create SaleItem
            SaleItem saleItem = new SaleItem(product, itemReq.getQuantity(), product.getSellingPrice());
            sale.addItem(saleItem);
            totalSaleAmount = totalSaleAmount.add(saleItem.getTotalPrice());

            // Create STOCK_OUT movement
            StockMovement movement = new StockMovement(
                    product, warehouse, MovementType.SALE, itemReq.getQuantity(), "SALE", null,
                    "Sale Invoice #" + invoice, performingUser
            );
            stockMovementRepository.save(movement);

            // Trigger alert engine check
            alertService.checkAndCreateStockAlerts(product, warehouse, inventory.getAvailableQuantity());
        }

        sale.setTotalAmount(totalSaleAmount);
        Sale savedSale = saleRepository.save(sale);

        // Update referenceId for stock movements
        for (SaleItem item : savedSale.getItems()) {
            auditLogService.logAction(null, performingUser, "PROCESS_SALE", "Sale", savedSale.getId(), null, "Sold " + item.getQuantity() + "x " + item.getProduct().getName() + " Invoice: " + invoice);
        }

        return savedSale;
    }
}
