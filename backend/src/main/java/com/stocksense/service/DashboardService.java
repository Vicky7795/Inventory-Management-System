package com.stocksense.service;

import com.stocksense.dto.DashboardResponse;
import com.stocksense.entity.*;
import com.stocksense.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class DashboardService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final StockMovementRepository stockMovementRepository;
    private final CategoryRepository categoryRepository;

    public DashboardService(ProductRepository productRepository, InventoryRepository inventoryRepository,
                            SaleRepository saleRepository, SaleItemRepository saleItemRepository,
                            PurchaseOrderRepository purchaseOrderRepository, StockMovementRepository stockMovementRepository,
                            CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.saleRepository = saleRepository;
        this.saleItemRepository = saleItemRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.categoryRepository = categoryRepository;
    }

    public DashboardResponse getDashboardData() {
        DashboardResponse resp = new DashboardResponse();

        // 1. KPI Counts
        List<Product> products = productRepository.findAll();
        resp.setTotalProducts((long) products.size());

        List<Inventory> inventories = inventoryRepository.findAll();
        long totalUnits = inventories.stream().mapToLong(Inventory::getQuantity).sum();
        resp.setTotalStockUnits(totalUnits);

        BigDecimal inventoryValue = BigDecimal.ZERO;
        long lowStockCount = 0;
        long outOfStockCount = 0;

        for (Product product : products) {
            Integer availableQty = inventoryRepository.getTotalAvailableQuantityByProductId(product.getId());
            if (availableQty == null) availableQty = 0;

            if (availableQty <= 0) {
                outOfStockCount++;
            } else if (product.getReorderLevel() != null && availableQty <= product.getReorderLevel()) {
                lowStockCount++;
            }

            Integer totalQty = inventoryRepository.getTotalQuantityByProductId(product.getId());
            if (totalQty != null && totalQty > 0) {
                inventoryValue = inventoryValue.add(product.getPurchasePrice().multiply(BigDecimal.valueOf(totalQty)));
            }
        }

        resp.setInventoryValue(inventoryValue);
        resp.setLowStockItemsCount(lowStockCount);
        resp.setOutOfStockItemsCount(outOfStockCount);

        // Expiring soon (within 30 days)
        List<Product> expiringProducts = productRepository.findExpiringSoon(LocalDate.now().plusDays(30));
        resp.setExpiringSoonCount((long) expiringProducts.size());

        // Pending Purchase Orders
        List<PurchaseOrder> pendingPOs = purchaseOrderRepository.findByStatus(POStatus.ORDERED);
        resp.setPendingPurchaseOrdersCount((long) pendingPOs.size());

        // Today & Monthly Sales
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();

        List<Sale> allSales = saleRepository.findAll();
        BigDecimal todaySales = allSales.stream()
                .filter(s -> s.getCreatedAt() != null && s.getCreatedAt().isAfter(startOfDay))
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal monthlySales = allSales.stream()
                .filter(s -> s.getCreatedAt() != null && s.getCreatedAt().isAfter(startOfMonth))
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        resp.setTodaySales(todaySales);
        resp.setMonthlySales(monthlySales);

        // 2. Chart Datasets
        // Sales Trend (Past 7 Days)
        List<DashboardResponse.SalesTrendPoint> salesTrend = new ArrayList<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM dd");
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.plusDays(1).atStartOfDay();

            List<Sale> daySalesList = allSales.stream()
                    .filter(s -> s.getCreatedAt() != null && !s.getCreatedAt().isBefore(dayStart) && s.getCreatedAt().isBefore(dayEnd))
                    .toList();

            BigDecimal sum = daySalesList.stream().map(Sale::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            salesTrend.add(new DashboardResponse.SalesTrendPoint(date.format(fmt), sum, daySalesList.size()));
        }
        resp.setSalesTrend(salesTrend);

        // Category Distribution & Values
        List<Category> categories = categoryRepository.findAll();
        List<DashboardResponse.CategoryDistributionPoint> catDist = new ArrayList<>();
        List<DashboardResponse.CategoryValuePoint> catVals = new ArrayList<>();

        for (Category category : categories) {
            List<Product> catProducts = productRepository.findByCategoryId(category.getId());
            long catStock = 0;
            BigDecimal catValSum = BigDecimal.ZERO;

            for (Product p : catProducts) {
                Integer qty = inventoryRepository.getTotalQuantityByProductId(p.getId());
                if (qty != null && qty > 0) {
                    catStock += qty;
                    catValSum = catValSum.add(p.getPurchasePrice().multiply(BigDecimal.valueOf(qty)));
                }
            }

            catDist.add(new DashboardResponse.CategoryDistributionPoint(category.getName(), (long) catProducts.size(), catStock));
            catVals.add(new DashboardResponse.CategoryValuePoint(category.getName(), catValSum));
        }

        resp.setCategoryDistribution(catDist);
        resp.setCategoryValues(catVals);

        // Top Selling Products
        Map<String, Integer> productQtyMap = new HashMap<>();
        Map<String, BigDecimal> productRevMap = new HashMap<>();
        List<SaleItem> saleItems = saleItemRepository.findAll();

        for (SaleItem item : saleItems) {
            String name = item.getProduct() != null ? item.getProduct().getName() : "Unknown";
            productQtyMap.put(name, productQtyMap.getOrDefault(name, 0) + item.getQuantity());
            productRevMap.put(name, productRevMap.getOrDefault(name, BigDecimal.ZERO).add(item.getTotalPrice()));
        }

        List<DashboardResponse.TopSellingProductPoint> topSelling = new ArrayList<>();
        productQtyMap.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .forEach(e -> topSelling.add(new DashboardResponse.TopSellingProductPoint(e.getKey(), e.getValue(), productRevMap.get(e.getKey()))));

        resp.setTopSellingProducts(topSelling);

        // Low Stock Products
        List<DashboardResponse.LowStockProductPoint> lowStockList = new ArrayList<>();
        for (Product p : products) {
            Integer availableQty = inventoryRepository.getTotalAvailableQuantityByProductId(p.getId());
            if (availableQty == null) availableQty = 0;
            if (p.getReorderLevel() != null && availableQty <= p.getReorderLevel()) {
                lowStockList.add(new DashboardResponse.LowStockProductPoint(p.getId(), p.getName(), p.getSku(), availableQty, p.getReorderLevel()));
            }
        }
        resp.setLowStockProducts(lowStockList);

        // Stock Movements IN vs OUT
        List<StockMovement> movements = stockMovementRepository.findAll();
        List<DashboardResponse.StockMovementPoint> movePoints = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = LocalDate.now().minusDays(i);
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.plusDays(1).atStartOfDay();

            List<StockMovement> dayMovements = movements.stream()
                    .filter(m -> m.getCreatedAt() != null && !m.getCreatedAt().isBefore(dayStart) && m.getCreatedAt().isBefore(dayEnd))
                    .toList();

            int inCount = dayMovements.stream().filter(m -> m.getType() == MovementType.PURCHASE || m.getType() == MovementType.TRANSFER_IN || m.getType() == MovementType.ADJUSTMENT && m.getQuantity() > 0).mapToInt(StockMovement::getQuantity).sum();
            int outCount = dayMovements.stream().filter(m -> m.getType() == MovementType.SALE || m.getType() == MovementType.TRANSFER_OUT || m.getType() == MovementType.DAMAGE).mapToInt(m -> Math.abs(m.getQuantity())).sum();

            movePoints.add(new DashboardResponse.StockMovementPoint(date.format(fmt), inCount, outCount));
        }
        resp.setStockMovements(movePoints);

        return resp;
    }
}
