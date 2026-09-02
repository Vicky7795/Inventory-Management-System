package com.stocksense.service;

import com.stocksense.dto.SaleItemRequest;
import com.stocksense.dto.SaleRequest;
import com.stocksense.entity.*;
import com.stocksense.exception.InsufficientStockException;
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
public class SaleServiceConcurrencyTest {

    @Autowired
    private SaleService saleService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private WarehouseRepository warehouseRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    private Product testProduct;
    private Warehouse testWarehouse;

    @BeforeEach
    public void setup() {
        testProduct = new Product();
        testProduct.setSku("SALE-SKU-" + UUID.randomUUID().toString().substring(0, 8));
        testProduct.setName("Test Sale Laptop");
        testProduct.setPurchasePrice(new BigDecimal("500.00"));
        testProduct.setSellingPrice(new BigDecimal("999.00"));
        testProduct = productRepository.save(testProduct);

        testWarehouse = new Warehouse(null, "Test Sale Warehouse " + UUID.randomUUID().toString().substring(0, 4), "Main Street", "Manager John", "ACTIVE");
        testWarehouse = warehouseRepository.save(testWarehouse);

        Inventory inv = new Inventory(testProduct, testWarehouse, null, 1, 0); // Quantity = 1
        inventoryRepository.save(inv);
    }

    @Test
    public void testSuccessfulSaleReducesInventory() {
        SaleRequest request = new SaleRequest();
        request.setWarehouseId(testWarehouse.getId());
        request.setCustomerName("John Doe");

        SaleItemRequest itemReq = new SaleItemRequest();
        itemReq.setProductId(testProduct.getId());
        itemReq.setQuantity(1);
        request.setItems(List.of(itemReq));

        Sale sale = saleService.processSale(request, "TEST_USER");
        assertNotNull(sale);
        assertNotNull(sale.getId());

        Inventory updatedInv = inventoryRepository.findByProductIdAndWarehouseId(testProduct.getId(), testWarehouse.getId()).orElseThrow();
        assertEquals(0, updatedInv.getQuantity());
        assertEquals(0, updatedInv.getAvailableQuantity());
    }

    @Test
    public void testInsufficientStockThrowsException() {
        SaleRequest request = new SaleRequest();
        request.setWarehouseId(testWarehouse.getId());
        request.setCustomerName("Jane Doe");

        SaleItemRequest itemReq = new SaleItemRequest();
        itemReq.setProductId(testProduct.getId());
        itemReq.setQuantity(5); // Requesting 5 when only 1 available!
        request.setItems(List.of(itemReq));

        assertThrows(InsufficientStockException.class, () -> {
            saleService.processSale(request, "TEST_USER");
        });

        // Verify inventory remains 1
        Inventory updatedInv = inventoryRepository.findByProductIdAndWarehouseId(testProduct.getId(), testWarehouse.getId()).orElseThrow();
        assertEquals(1, updatedInv.getQuantity());
    }
}
