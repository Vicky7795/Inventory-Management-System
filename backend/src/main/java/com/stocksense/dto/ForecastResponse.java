package com.stocksense.dto;

import java.time.LocalDate;
import java.util.List;

public class ForecastResponse {

    private Long productId;
    private String productName;
    private String sku;
    private Integer currentStock;
    private Double avgDailyDemand;
    private Integer forecastPeriodDays;
    private Integer predictedDemand;
    private Integer expectedStockRemaining;
    private LocalDate expectedStockoutDate;
    private String recommendation;
    private Integer recommendedOrderQuantity;
    private Boolean sufficientData;
    private String preferredSupplierName;
    private List<DailyForecastPoint> dailyChart;

    public ForecastResponse() {}

    public static class DailyForecastPoint {
        private String date;
        private Integer projectedStock;
        private Double projectedSales;

        public DailyForecastPoint() {}
        public DailyForecastPoint(String date, Integer projectedStock, Double projectedSales) {
            this.date = date;
            this.projectedStock = projectedStock;
            this.projectedSales = projectedSales;
        }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public Integer getProjectedStock() { return projectedStock; }
        public void setProjectedStock(Integer projectedStock) { this.projectedStock = projectedStock; }

        public Double getProjectedSales() { return projectedSales; }
        public void setProjectedSales(Double projectedSales) { this.projectedSales = projectedSales; }
    }

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public Integer getCurrentStock() { return currentStock; }
    public void setCurrentStock(Integer currentStock) { this.currentStock = currentStock; }

    public Double getAvgDailyDemand() { return avgDailyDemand; }
    public void setAvgDailyDemand(Double avgDailyDemand) { this.avgDailyDemand = avgDailyDemand; }

    public Integer getForecastPeriodDays() { return forecastPeriodDays; }
    public void setForecastPeriodDays(Integer forecastPeriodDays) { this.forecastPeriodDays = forecastPeriodDays; }

    public Integer getPredictedDemand() { return predictedDemand; }
    public void setPredictedDemand(Integer predictedDemand) { this.predictedDemand = predictedDemand; }

    public Integer getExpectedStockRemaining() { return expectedStockRemaining; }
    public void setExpectedStockRemaining(Integer expectedStockRemaining) { this.expectedStockRemaining = expectedStockRemaining; }

    public LocalDate getExpectedStockoutDate() { return expectedStockoutDate; }
    public void setExpectedStockoutDate(LocalDate expectedStockoutDate) { this.expectedStockoutDate = expectedStockoutDate; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public Integer getRecommendedOrderQuantity() { return recommendedOrderQuantity; }
    public void setRecommendedOrderQuantity(Integer recommendedOrderQuantity) { this.recommendedOrderQuantity = recommendedOrderQuantity; }

    public Boolean getSufficientData() { return sufficientData; }
    public void setSufficientData(Boolean sufficientData) { this.sufficientData = sufficientData; }

    public String getPreferredSupplierName() { return preferredSupplierName; }
    public void setPreferredSupplierName(String preferredSupplierName) { this.preferredSupplierName = preferredSupplierName; }

    public List<DailyForecastPoint> getDailyChart() { return dailyChart; }
    public void setDailyChart(List<DailyForecastPoint> dailyChart) { this.dailyChart = dailyChart; }
}
