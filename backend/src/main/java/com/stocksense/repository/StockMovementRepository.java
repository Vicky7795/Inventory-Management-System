package com.stocksense.repository;

import com.stocksense.entity.MovementType;
import com.stocksense.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    List<StockMovement> findByProductIdOrderByCreatedAtDesc(Long productId);
    List<StockMovement> findByWarehouseIdOrderByCreatedAtDesc(Long warehouseId);
    List<StockMovement> findByTypeOrderByCreatedAtDesc(MovementType type);
    List<StockMovement> findAllByOrderByCreatedAtDesc();
}
