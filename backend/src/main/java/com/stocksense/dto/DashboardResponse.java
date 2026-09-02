package com.stocksense.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class DashboardResponse {

    private Long totalProducts;
    private Long totalStockUnits;
    private BigDecimal inventoryValue;
    private BigDecimal todaySales;
    private BigDecimal monthlySales;
    private Long lowStockItemsCount;
    private Long outOfStockItemsCount;
    private Long expiringSoonCount;
    private Long pendingPurchaseOrdersCount;

    private List<SalesTrendPoint> salesTrend;
    private List<CategoryDistributionPoint> categoryDistribution;
    private List<TopSellingProductPoint> topSellingProducts;
    private List<LowStockProductPoint> lowStockProducts;
    private List<StockMovementPoint> stockMovements;
    private List<CategoryValuePoint> categoryValues;

    public DashboardResponse() {}

    public static class SalesTrendPoint {
        private String date;
        private BigDecimal sales;
        private Integer orders;

        public SalesTrendPoint(String date, BigDecimal sales, Integer orders) {
            this.date = date;
            this.sales = sales;
            this.orders = orders;
        }

        public String getDate() { return date; }
        public BigDecimal getSales() { return sales; }
        public Integer getOrders() { return orders; }
    }

    public static class CategoryDistributionPoint {
        private String category;
        private Long count;
        private Long stock;

        public CategoryDistributionPoint(String category, Long count, Long stock) {
            this.category = category;
            this.count = count;
            this.stock = stock;
        }

        public String getCategory() { return category; }
        public Long getCount() { return count; }
        public Long getStock() { return stock; }
    }

    public static class TopSellingProductPoint {
        private String name;
        private Integer totalQuantitySold;
        private BigDecimal totalRevenue;

        public TopSellingProductPoint(String name, Integer totalQuantitySold, BigDecimal totalRevenue) {
            this.name = name;
            this.totalQuantitySold = totalQuantitySold;
            this.totalRevenue = totalRevenue;
        }

        public String getName() { return name; }
        public Integer getTotalQuantitySold() { return totalQuantitySold; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
    }

    public static class LowStockProductPoint {
        private Long id;
        private String name;
        private String sku;
        private Integer currentStock;
        private Integer reorderLevel;

        public LowStockProductPoint(Long id, String name, String sku, Integer currentStock, Integer reorderLevel) {
            this.id = id;
            this.name = name;
            this.sku = sku;
            this.currentStock = currentStock;
            this.reorderLevel = reorderLevel;
        }

        public Long getId() { return id; }
        public String getName() { return name; }
        public String getSku() { return sku; }
        public Integer getCurrentStock() { return currentStock; }
        public Integer getReorderLevel() { return reorderLevel; }
    }

    public static class StockMovementPoint {
        private String date;
        private Integer inCount;
        private Integer outCount;

        public StockMovementPoint(String date, Integer inCount, Integer outCount) {
            this.date = date;
            this.inCount = inCount;
            this.outCount = outCount;
        }

        public String getDate() { return date; }
        public Integer getInCount() { return inCount; }
        public Integer getOutCount() { return outCount; }
    }

    public static class CategoryValuePoint {
        private String category;
        private BigDecimal value;

        public CategoryValuePoint(String category, BigDecimal value) {
            this.category = category;
            this.value = value;
        }

        public String getCategory() { return category; }
        public BigDecimal getValue() { return value; }
    }

    public Long getTotalProducts() { return totalProducts; }
    public void setTotalProducts(Long totalProducts) { this.totalProducts = totalProducts; }

    public Long getTotalStockUnits() { return totalStockUnits; }
    public void setTotalStockUnits(Long totalStockUnits) { this.totalStockUnits = totalStockUnits; }

    public BigDecimal getInventoryValue() { return inventoryValue; }
    public void setInventoryValue(BigDecimal inventoryValue) { this.inventoryValue = inventoryValue; }

    public BigDecimal getTodaySales() { return todaySales; }
    public void setTodaySales(BigDecimal todaySales) { this.todaySales = todaySales; }

    public BigDecimal getMonthlySales() { return monthlySales; }
    public void setMonthlySales(BigDecimal monthlySales) { this.monthlySales = monthlySales; }

    public Long getLowStockItemsCount() { return lowStockItemsCount; }
    public void setLowStockItemsCount(Long lowStockItemsCount) { this.lowStockItemsCount = lowStockItemsCount; }

    public Long getOutOfStockItemsCount() { return outOfStockItemsCount; }
    public void setOutOfStockItemsCount(Long outOfStockItemsCount) { this.outOfStockItemsCount = outOfStockItemsCount; }

    public Long getExpiringSoonCount() { return expiringSoonCount; }
    public void setExpiringSoonCount(Long expiringSoonCount) { this.expiringSoonCount = expiringSoonCount; }

    public Long getPendingPurchaseOrdersCount() { return pendingPurchaseOrdersCount; }
    public void setPendingPurchaseOrdersCount(Long pendingPurchaseOrdersCount) { this.pendingPurchaseOrdersCount = pendingPurchaseOrdersCount; }

    public List<SalesTrendPoint> getSalesTrend() { return salesTrend; }
    public void setSalesTrend(List<SalesTrendPoint> salesTrend) { this.salesTrend = salesTrend; }

    public List<CategoryDistributionPoint> getCategoryDistribution() { return categoryDistribution; }
    public void setCategoryDistribution(List<CategoryDistributionPoint> categoryDistribution) { this.categoryDistribution = categoryDistribution; }

    public List<TopSellingProductPoint> getTopSellingProducts() { return topSellingProducts; }
    public void setTopSellingProducts(List<TopSellingProductPoint> topSellingProducts) { this.topSellingProducts = topSellingProducts; }

    public List<LowStockProductPoint> getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(List<LowStockProductPoint> lowStockProducts) { this.lowStockProducts = lowStockProducts; }

    public List<StockMovementPoint> getStockMovements() { return stockMovements; }
    public void setStockMovements(List<StockMovementPoint> stockMovements) { this.stockMovements = stockMovements; }

    public List<CategoryValuePoint> getCategoryValues() { return categoryValues; }
    public void setCategoryValues(List<CategoryValuePoint> categoryValues) { this.categoryValues = categoryValues; }
}
