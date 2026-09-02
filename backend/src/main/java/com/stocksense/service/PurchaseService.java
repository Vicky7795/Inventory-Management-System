package com.stocksense.service;

import com.stocksense.dto.PurchaseOrderItemRequest;
import com.stocksense.dto.PurchaseOrderRequest;
import com.stocksense.entity.*;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class PurchaseService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final StockMovementRepository stockMovementRepository;
    private final AuditLogService auditLogService;
    private final AlertService alertService;

    public PurchaseService(PurchaseOrderRepository purchaseOrderRepository, SupplierRepository supplierRepository,
                           WarehouseRepository warehouseRepository, ProductRepository productRepository,
                           InventoryRepository inventoryRepository, StockMovementRepository stockMovementRepository,
                           AuditLogService auditLogService, AlertService alertService) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.supplierRepository = supplierRepository;
        this.warehouseRepository = warehouseRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.auditLogService = auditLogService;
        this.alertService = alertService;
    }

    public List<PurchaseOrder> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAllByOrderByCreatedAtDesc();
    }

    public PurchaseOrder getPurchaseOrderById(Long id) {
        return purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase Order not found with id: " + id));
    }

    @Transactional
    public PurchaseOrder createPurchaseOrder(PurchaseOrderRequest request, String performingUser) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + request.getSupplierId()));

        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        PurchaseOrder po = new PurchaseOrder();
        po.setSupplier(supplier);
        po.setWarehouse(warehouse);
        po.setStatus(POStatus.ORDERED);
        po.setExpectedDeliveryDate(request.getExpectedDeliveryDate());
        po.setCreatedBy(performingUser);

        BigDecimal total = BigDecimal.ZERO;

        for (PurchaseOrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + itemReq.getProductId()));

            PurchaseOrderItem item = new PurchaseOrderItem(product, itemReq.getQuantity(), itemReq.getUnitPrice());
            po.addItem(item);
            total = total.add(item.getTotalPrice());
        }

        po.setTotalAmount(total);
        PurchaseOrder saved = purchaseOrderRepository.save(po);

        // DO NOT INCREASE INVENTORY HERE! Stock increases only upon receiving.
        auditLogService.logAction(null, performingUser, "CREATE_PURCHASE_ORDER", "PurchaseOrder", saved.getId(), null, "PO #" + saved.getId() + " Total: $" + saved.getTotalAmount());
        return saved;
    }

    @Transactional
    public PurchaseOrder receiveStock(Long purchaseOrderId, String performingUser) {
        PurchaseOrder po = getPurchaseOrderById(purchaseOrderId);

        if (po.getStatus() == POStatus.RECEIVED) {
            throw new BadRequestException("Purchase Order #" + purchaseOrderId + " has already been received.");
        }
        if (po.getStatus() == POStatus.CANCELLED) {
            throw new BadRequestException("Cannot receive stock for a cancelled Purchase Order.");
        }

        Warehouse warehouse = po.getWarehouse();

        for (PurchaseOrderItem item : po.getItems()) {
            Product product = item.getProduct();
            int qtyToReceive = item.getQuantity() - item.getReceivedQuantity();

            if (qtyToReceive <= 0) continue;

            item.setReceivedQuantity(item.getQuantity());

            // Increase warehouse stock
            Optional<Inventory> inventoryOpt = inventoryRepository.findByProductIdAndWarehouseId(product.getId(), warehouse.getId());
            Inventory inventory;
            if (inventoryOpt.isPresent()) {
                inventory = inventoryOpt.get();
                inventory.setQuantity(inventory.getQuantity() + qtyToReceive);
            } else {
                inventory = new Inventory(product, warehouse, null, qtyToReceive, 0);
            }
            inventoryRepository.save(inventory);

            // Record STOCK_IN movement
            StockMovement movement = new StockMovement(
                    product, warehouse, MovementType.PURCHASE, qtyToReceive, "PURCHASE_ORDER", po.getId(),
                    "Stock received for PO #" + po.getId(), performingUser
            );
            stockMovementRepository.save(movement);

            alertService.checkAndCreateStockAlerts(product, warehouse, inventory.getAvailableQuantity());
        }

        po.setStatus(POStatus.RECEIVED);
        PurchaseOrder saved = purchaseOrderRepository.save(po);

        auditLogService.logAction(null, performingUser, "RECEIVE_PURCHASE_ORDER", "PurchaseOrder", saved.getId(), POStatus.ORDERED.name(), POStatus.RECEIVED.name());
        return saved;
    }
}
