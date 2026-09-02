package com.stocksense.service;

import com.stocksense.dto.StockTransferRequest;
import com.stocksense.entity.*;
import com.stocksense.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_EACH_TEST_METHOD)
public class TransferServiceTest {

    @Autowired
    private TransferService transferService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private WarehouseRepository warehouseRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    private Product product;
    private Warehouse warehouseA;
    private Warehouse warehouseB;

    @BeforeEach
    public void setup() {
        product = new Product();
        product.setSku("TR-SKU-" + UUID.randomUUID().toString().substring(0, 8));
        product.setName("Transfer Item");
        product.setPurchasePrice(new BigDecimal("15.00"));
        product.setSellingPrice(new BigDecimal("30.00"));
        product = productRepository.save(product);

        warehouseA = warehouseRepository.save(new Warehouse(null, "Warehouse A " + UUID.randomUUID().toString().substring(0, 4), "Loc A", "Mgr A", "ACTIVE"));
        warehouseB = warehouseRepository.save(new Warehouse(null, "Warehouse B " + UUID.randomUUID().toString().substring(0, 4), "Loc B", "Mgr B", "ACTIVE"));

        inventoryRepository.save(new Inventory(product, warehouseA, null, 20, 0)); // 20 units in A
    }

    @Test
    public void testStockTransfer() {
        StockTransferRequest request = new StockTransferRequest();
        request.setProductId(product.getId());
        request.setSourceWarehouseId(warehouseA.getId());
        request.setDestinationWarehouseId(warehouseB.getId());
        request.setQuantity(5);

        StockTransfer transfer = transferService.transferStock(request, "TEST_USER");
        assertNotNull(transfer.getId());

        Inventory invA = inventoryRepository.findByProductIdAndWarehouseId(product.getId(), warehouseA.getId()).orElseThrow();
        Inventory invB = inventoryRepository.findByProductIdAndWarehouseId(product.getId(), warehouseB.getId()).orElseThrow();

        assertEquals(15, invA.getQuantity());
        assertEquals(5, invB.getQuantity());
    }
}
