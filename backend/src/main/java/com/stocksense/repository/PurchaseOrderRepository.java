package com.stocksense.repository;

import com.stocksense.entity.POStatus;
import com.stocksense.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    List<PurchaseOrder> findBySupplierId(Long supplierId);
    List<PurchaseOrder> findByWarehouseId(Long warehouseId);
    List<PurchaseOrder> findByStatus(POStatus status);
    List<PurchaseOrder> findAllByOrderByCreatedAtDesc();
}
