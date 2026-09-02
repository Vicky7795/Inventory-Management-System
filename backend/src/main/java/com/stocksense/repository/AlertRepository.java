package com.stocksense.repository;

import com.stocksense.entity.Alert;
import com.stocksense.entity.AlertType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findAllByOrderByCreatedAtDesc();
    List<Alert> findByStatus(String status);
    Optional<Alert> findByProductIdAndTypeAndStatus(Long productId, AlertType type, String status);
}
