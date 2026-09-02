package com.stocksense.service;

import com.stocksense.dto.PurchaseOrderItemRequest;
import com.stocksense.dto.PurchaseOrderRequest;
import com.stocksense.entity.*;
import com.stocksense.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_EACH_TEST_METHOD)
public class PurchaseServiceTest {

    @Autowired
    private PurchaseService purchaseService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private WarehouseRepository warehouseRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    private Product product;
    private Supplier supplier;
    private Warehouse warehouse;

    @BeforeEach
    public void setup() {
        product = new Product();
        product.setSku("PO-SKU-" + UUID.randomUUID().toString().substring(0, 8));
        product.setName("PO Test Product");
        product.setPurchasePrice(new BigDecimal("10.00"));
        product.setSellingPrice(new BigDecimal("20.00"));
        product = productRepository.save(product);

        supplier = supplierRepository.save(new Supplier(null, "Test Supplier " + UUID.randomUUID().toString().substring(0, 4), "Test Co", "123456", "test@sup.com", "Address", 3, "ACTIVE"));
        warehouse = warehouseRepository.save(new Warehouse(null, "PO Warehouse " + UUID.randomUUID().toString().substring(0, 4), "City Center", "Manager Bob", "ACTIVE"));
    }

    @Test
    public void testCreationDoesNotIncreaseInventoryUntilReceived() {
        PurchaseOrderRequest request = new PurchaseOrderRequest();
        request.setSupplierId(supplier.getId());
        request.setWarehouseId(warehouse.getId());

        PurchaseOrderItemRequest itemReq = new PurchaseOrderItemRequest();
        itemReq.setProductId(product.getId());
        itemReq.setQuantity(50);
        itemReq.setUnitPrice(new BigDecimal("10.00"));
        request.setItems(List.of(itemReq));

        PurchaseOrder po = purchaseService.createPurchaseOrder(request, "TEST_USER");
        assertEquals(POStatus.ORDERED, po.getStatus());

        // Verify stock is still 0 before receiving!
        Integer stock = inventoryRepository.getTotalAvailableQuantityByProductId(product.getId());
        assertTrue(stock == null || stock == 0);

        // Receive stock
        PurchaseOrder receivedPO = purchaseService.receiveStock(po.getId(), "TEST_USER");
        assertEquals(POStatus.RECEIVED, receivedPO.getStatus());

        // Verify inventory increased to 50
        Integer updatedStock = inventoryRepository.getTotalAvailableQuantityByProductId(product.getId());
        assertEquals(50, updatedStock);
    }
}
