package com.stocksense.service;

import com.stocksense.dto.ForecastResponse;
import com.stocksense.entity.Product;
import com.stocksense.entity.SaleItem;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.InventoryRepository;
import com.stocksense.repository.ProductRepository;
import com.stocksense.repository.SaleItemRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class DemandForecastService {

    private final ProductRepository productRepository;
    private final SaleItemRepository saleItemRepository;
    private final InventoryRepository inventoryRepository;

    public DemandForecastService(ProductRepository productRepository, SaleItemRepository saleItemRepository, InventoryRepository inventoryRepository) {
        this.productRepository = productRepository;
        this.saleItemRepository = saleItemRepository;
        this.inventoryRepository = inventoryRepository;
    }

    public ForecastResponse getForecastForProduct(Long productId, Integer forecastDays) {
        if (forecastDays == null || forecastDays <= 0) forecastDays = 30;

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        Integer currentStock = inventoryRepository.getTotalAvailableQuantityByProductId(productId);
        if (currentStock == null) currentStock = 0;

        // Fetch sales from the past 90 days for demand calculation
        LocalDateTime ninetyDaysAgo = LocalDateTime.now().minusDays(90);
        List<SaleItem> saleItems = saleItemRepository.findByProductId(productId);
        List<SaleItem> recentSales = saleItems.stream()
                .filter(si -> si.getSale() != null && si.getSale().getCreatedAt() != null && si.getSale().getCreatedAt().isAfter(ninetyDaysAgo))
                .toList();

        int totalUnitsSold = recentSales.stream().mapToInt(SaleItem::getQuantity).sum();

        ForecastResponse response = new ForecastResponse();
        response.setProductId(product.getId());
        response.setProductName(product.getName());
        response.setSku(product.getSku());
        response.setCurrentStock(currentStock);
        response.setForecastPeriodDays(forecastDays);

        if (recentSales.isEmpty() || totalUnitsSold == 0) {
            response.setSufficientData(false);
            response.setAvgDailyDemand(0.0);
            response.setPredictedDemand(0);
            response.setExpectedStockRemaining(currentStock);
            response.setRecommendation("Insufficient historical data for reliable forecast.");
            response.setRecommendedOrderQuantity(Math.max(0, (product.getReorderLevel() != null ? product.getReorderLevel() : 15) - currentStock));
            return response;
        }

        response.setSufficientData(true);
        double avgDailyDemand = (double) totalUnitsSold / 90.0;
        // Clamp min readable demand for active items
        if (avgDailyDemand < 0.1) avgDailyDemand = 0.1;
        response.setAvgDailyDemand(Math.round(avgDailyDemand * 100.0) / 100.0);

        int predictedDemand = (int) Math.ceil(avgDailyDemand * forecastDays);
        response.setPredictedDemand(predictedDemand);

        int remainingStock = currentStock - predictedDemand;
        response.setExpectedStockRemaining(remainingStock);

        double daysUntilStockout = currentStock > 0 ? (currentStock / avgDailyDemand) : 0;
        LocalDate stockoutDate = LocalDate.now().plusDays((long) Math.floor(daysUntilStockout));
        response.setExpectedStockoutDate(stockoutDate);

        // Calculate reorder recommendation
        int leadTimeDays = 4;
        int safetyStock = 10;
        int expectedRequirementDuringLeadTime = (int) Math.ceil(avgDailyDemand * leadTimeDays);
        int recommendedOrder = Math.max(0, (expectedRequirementDuringLeadTime + safetyStock) - currentStock);
        response.setRecommendedOrderQuantity(recommendedOrder);

        if (currentStock <= 0) {
            response.setRecommendation("CRITICAL: Out of Stock! Reorder immediately.");
        } else if (daysUntilStockout <= forecastDays) {
            response.setRecommendation("WARNING: Stockout expected in " + (int) daysUntilStockout + " days. Reorder now.");
        } else {
            response.setRecommendation("HEALTHY: Stock level adequate for " + (int) daysUntilStockout + " days.");
        }

        // Daily trend chart simulation projection
        List<ForecastResponse.DailyForecastPoint> dailyChart = new ArrayList<>();
        double simStock = currentStock;
        for (int i = 0; i <= forecastDays; i += Math.max(1, forecastDays / 10)) {
            String label = LocalDate.now().plusDays(i).format(DateTimeFormatter.ofPattern("MMM dd"));
            int projStock = (int) Math.max(0, Math.round(simStock - (avgDailyDemand * i)));
            double projSales = Math.round(avgDailyDemand * i * 10.0) / 10.0;
            dailyChart.add(new ForecastResponse.DailyForecastPoint(label, projStock, projSales));
        }
        response.setDailyChart(dailyChart);

        return response;
    }

    public List<ForecastResponse> getAllProductForecasts(Integer days) {
        List<Product> products = productRepository.findByActiveTrue();
        List<ForecastResponse> forecasts = new ArrayList<>();
        for (Product product : products) {
            forecasts.add(getForecastForProduct(product.getId(), days));
        }
        return forecasts;
    }
}
