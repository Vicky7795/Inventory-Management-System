package com.stocksense.service;

import com.stocksense.entity.*;
import com.stocksense.repository.AlertRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class AlertService {

    private final AlertRepository alertRepository;

    public AlertService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    @Transactional
    public void checkAndCreateStockAlerts(Product product, Warehouse warehouse, int currentStock) {
        if (currentStock <= 0) {
            // OUT OF STOCK
            Optional<Alert> existing = alertRepository.findByProductIdAndTypeAndStatus(product.getId(), AlertType.OUT_OF_STOCK, "ACTIVE");
            if (existing.isEmpty()) {
                Alert alert = new Alert(
                        AlertType.OUT_OF_STOCK,
                        product,
                        warehouse,
                        "CRITICAL: Product " + product.getName() + " (SKU: " + product.getSku() + ") is completely OUT OF STOCK!",
                        AlertSeverity.CRITICAL
                );
                alertRepository.save(alert);
            }
        } else if (product.getReorderLevel() != null && currentStock <= product.getReorderLevel()) {
            // LOW STOCK
            Optional<Alert> existing = alertRepository.findByProductIdAndTypeAndStatus(product.getId(), AlertType.LOW_STOCK, "ACTIVE");
            if (existing.isEmpty()) {
                Alert alert = new Alert(
                        AlertType.LOW_STOCK,
                        product,
                        warehouse,
                        "WARNING: Product " + product.getName() + " (SKU: " + product.getSku() + ") is LOW ON STOCK (" + currentStock + " left, reorder level: " + product.getReorderLevel() + ").",
                        AlertSeverity.HIGH
                );
                alertRepository.save(alert);
            }
        }

        if (product.getMaximumStock() != null && currentStock > product.getMaximumStock()) {
            // OVERSTOCK
            Optional<Alert> existing = alertRepository.findByProductIdAndTypeAndStatus(product.getId(), AlertType.OVERSTOCK, "ACTIVE");
            if (existing.isEmpty()) {
                Alert alert = new Alert(
                        AlertType.OVERSTOCK,
                        product,
                        warehouse,
                        "INFO: Product " + product.getName() + " is OVERSTOCKED (" + currentStock + " units vs max " + product.getMaximumStock() + ").",
                        AlertSeverity.LOW
                );
                alertRepository.save(alert);
            }
        }

        if (Boolean.TRUE.equals(product.getExpiryRequired()) && product.getExpiryDate() != null) {
            long daysToExpiry = java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), product.getExpiryDate());
            if (daysToExpiry <= 30 && daysToExpiry >= 0) {
                Optional<Alert> existing = alertRepository.findByProductIdAndTypeAndStatus(product.getId(), AlertType.EXPIRY, "ACTIVE");
                if (existing.isEmpty()) {
                    Alert alert = new Alert(
                            AlertType.EXPIRY,
                            product,
                            warehouse,
                            "WARNING: Product " + product.getName() + " expires in " + daysToExpiry + " days (Expiry: " + product.getExpiryDate() + ").",
                            daysToExpiry <= 7 ? AlertSeverity.CRITICAL : AlertSeverity.MEDIUM
                    );
                    alertRepository.save(alert);
                }
            }
        }
    }

    public List<Alert> getAllAlerts() {
        return alertRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Alert> getActiveAlerts() {
        return alertRepository.findByStatus("ACTIVE");
    }

    @Transactional
    public Alert resolveAlert(Long alertId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found with id: " + alertId));
        alert.setStatus("RESOLVED");
        return alertRepository.save(alert);
    }
}
