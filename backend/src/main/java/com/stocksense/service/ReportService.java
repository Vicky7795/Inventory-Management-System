package com.stocksense.service;

import com.stocksense.entity.*;
import com.stocksense.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class ReportService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final StockMovementRepository stockMovementRepository;
    private final SupplierRepository supplierRepository;

    public ReportService(ProductRepository productRepository, InventoryRepository inventoryRepository,
                         SaleRepository saleRepository, SaleItemRepository saleItemRepository,
                         PurchaseOrderRepository purchaseOrderRepository, StockMovementRepository stockMovementRepository,
                         SupplierRepository supplierRepository) {
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.saleRepository = saleRepository;
        this.saleItemRepository = saleItemRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.supplierRepository = supplierRepository;
    }

    public Map<String, Object> getInventoryReport() {
        List<Inventory> inventories = inventoryRepository.findAll();
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Inventory Status Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("totalRecords", inventories.size());
        report.put("items", inventories);
        return report;
    }

    public Map<String, Object> getSalesReport() {
        List<Sale> sales = saleRepository.findAllByOrderByCreatedAtDesc();
        BigDecimal totalRev = sales.stream().map(Sale::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Sales Ledger Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("totalSalesCount", sales.size());
        report.put("totalRevenue", totalRev);
        report.put("sales", sales);
        return report;
    }

    public Map<String, Object> getPurchaseReport() {
        List<PurchaseOrder> pos = purchaseOrderRepository.findAllByOrderByCreatedAtDesc();
        BigDecimal totalSpend = pos.stream().map(PurchaseOrder::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Purchase Orders Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("totalOrdersCount", pos.size());
        report.put("totalSpend", totalSpend);
        report.put("purchaseOrders", pos);
        return report;
    }

    public Map<String, Object> getStockMovementReport() {
        List<StockMovement> movements = stockMovementRepository.findAllByOrderByCreatedAtDesc();
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Stock Movement Audit Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("totalMovements", movements.size());
        report.put("movements", movements);
        return report;
    }

    public Map<String, Object> getLowStockReport() {
        List<Product> products = productRepository.findAll();
        List<Map<String, Object>> items = new ArrayList<>();
        for (Product p : products) {
            Integer qty = inventoryRepository.getTotalAvailableQuantityByProductId(p.getId());
            if (qty == null) qty = 0;
            if (p.getReorderLevel() != null && qty <= p.getReorderLevel()) {
                Map<String, Object> map = new LinkedHashMap<>();
                map.put("productId", p.getId());
                map.put("name", p.getName());
                map.put("sku", p.getSku());
                map.put("currentStock", qty);
                map.put("reorderLevel", p.getReorderLevel());
                map.put("status", qty <= 0 ? "OUT_OF_STOCK" : "LOW_STOCK");
                items.add(map);
            }
        }
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Low Stock & Out of Stock Exception Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("totalAlertItems", items.size());
        report.put("items", items);
        return report;
    }

    public Map<String, Object> getExpiryReport() {
        List<Product> expiring = productRepository.findExpiringSoon(LocalDate.now().plusDays(90));
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Expiring Products Report (90 Days Window)");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("expiringCount", expiring.size());
        report.put("products", expiring);
        return report;
    }

    public Map<String, Object> getSupplierReport() {
        List<Supplier> suppliers = supplierRepository.findAll();
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Supplier Directory & Performance Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("totalSuppliers", suppliers.size());
        report.put("suppliers", suppliers);
        return report;
    }

    public Map<String, Object> getInventoryValuationReport() {
        List<Product> products = productRepository.findAll();
        List<Map<String, Object>> list = new ArrayList<>();
        BigDecimal totalValuation = BigDecimal.ZERO;

        for (Product p : products) {
            Integer qty = inventoryRepository.getTotalQuantityByProductId(p.getId());
            if (qty == null) qty = 0;
            BigDecimal val = p.getPurchasePrice().multiply(BigDecimal.valueOf(qty));
            totalValuation = totalValuation.add(val);

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("sku", p.getSku());
            m.put("name", p.getName());
            m.put("unitPrice", p.getPurchasePrice());
            m.put("quantity", qty);
            m.put("totalValuation", val);
            list.add(m);
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Inventory Asset Valuation Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("totalPortfolioValue", totalValuation);
        report.put("valuationBreakdown", list);
        return report;
    }

    public Map<String, Object> getFastMovingProductsReport() {
        List<SaleItem> items = saleItemRepository.findAll();
        Map<Long, Integer> qtyMap = new HashMap<>();
        Map<Long, String> nameMap = new HashMap<>();

        for (SaleItem item : items) {
            Product p = item.getProduct();
            if (p != null) {
                qtyMap.put(p.getId(), qtyMap.getOrDefault(p.getId(), 0) + item.getQuantity());
                nameMap.put(p.getId(), p.getName());
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        qtyMap.entrySet().stream()
                .sorted(Map.Entry.<Long, Integer>comparingByValue().reversed())
                .limit(10)
                .forEach(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("productId", e.getKey());
                    m.put("productName", nameMap.get(e.getKey()));
                    m.put("totalUnitsSold", e.getValue());
                    result.add(m);
                });

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Fast Moving High Demand Products Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("topProducts", result);
        return report;
    }

    public Map<String, Object> getSlowMovingProductsReport() {
        List<Product> products = productRepository.findByActiveTrue();
        List<SaleItem> items = saleItemRepository.findAll();
        Map<Long, Integer> qtyMap = new HashMap<>();
        for (SaleItem item : items) {
            if (item.getProduct() != null) {
                qtyMap.put(item.getProduct().getId(), qtyMap.getOrDefault(item.getProduct().getId(), 0) + item.getQuantity());
            }
        }

        List<Map<String, Object>> slowList = new ArrayList<>();
        for (Product p : products) {
            int soldQty = qtyMap.getOrDefault(p.getId(), 0);
            if (soldQty < 5) {
                Integer currentStock = inventoryRepository.getTotalQuantityByProductId(p.getId());
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("productId", p.getId());
                m.put("sku", p.getSku());
                m.put("name", p.getName());
                m.put("totalUnitsSold", soldQty);
                m.put("currentStock", currentStock != null ? currentStock : 0);
                slowList.add(m);
            }
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportName", "Slow Moving & Dead Stock Identification Report");
        report.put("generatedAt", LocalDate.now().toString());
        report.put("slowMovingCount", slowList.size());
        report.put("products", slowList);
        return report;
    }
}
