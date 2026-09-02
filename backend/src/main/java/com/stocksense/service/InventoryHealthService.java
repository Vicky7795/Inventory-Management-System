package com.stocksense.service;

import com.stocksense.dto.InventoryHealthResponse;
import com.stocksense.entity.Product;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.InventoryRepository;
import com.stocksense.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class InventoryHealthService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;

    public InventoryHealthService(ProductRepository productRepository, InventoryRepository inventoryRepository) {
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
    }

    public InventoryHealthResponse getHealthScore(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        Integer currentStock = inventoryRepository.getTotalAvailableQuantityByProductId(productId);
        if (currentStock == null) currentStock = 0;

        int stockScore = 35;
        String issue = "None";

        if (currentStock <= 0) {
            stockScore = 0;
            issue = "Out of Stock";
        } else if (product.getReorderLevel() != null && currentStock <= product.getReorderLevel()) {
            stockScore = 15;
            issue = "Low Stock Level";
        } else if (product.getMaximumStock() != null && currentStock > product.getMaximumStock()) {
            stockScore = 25;
            issue = "Overstocked";
        }

        int demandScore = 25;
        int expiryScore = 20;

        if (Boolean.TRUE.equals(product.getExpiryRequired()) && product.getExpiryDate() != null) {
            long daysToExpiry = java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), product.getExpiryDate());
            if (daysToExpiry <= 7) {
                expiryScore = 0;
                issue = "Critical Expiry Risk (<7 days)";
            } else if (daysToExpiry <= 30) {
                expiryScore = 10;
                issue = "Approaching Expiry (<30 days)";
            }
        }

        int supplierScore = 20; // Default good supplier score

        int totalScore = stockScore + demandScore + expiryScore + supplierScore;
        String status;
        if (totalScore >= 80) {
            status = "Healthy";
        } else if (totalScore >= 50) {
            status = "Needs Attention";
        } else {
            status = "Critical";
        }

        return new InventoryHealthResponse(
                product.getId(), product.getName(), product.getSku(), totalScore, status,
                stockScore, demandScore, expiryScore, supplierScore, issue
        );
    }

    public List<InventoryHealthResponse> getAllHealthScores() {
        List<Product> products = productRepository.findByActiveTrue();
        List<InventoryHealthResponse> list = new ArrayList<>();
        for (Product product : products) {
            list.add(getHealthScore(product.getId()));
        }
        return list;
    }
}
