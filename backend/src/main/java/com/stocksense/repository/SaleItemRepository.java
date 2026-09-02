package com.stocksense.repository;

import com.stocksense.entity.SaleItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {
    List<SaleItem> findBySaleId(Long saleId);
    List<SaleItem> findByProductId(Long productId);

    @Query("SELECT si FROM SaleItem si WHERE si.sale.createdAt >= :sinceDate")
    List<SaleItem> findItemsSoldSince(@Param("sinceDate") LocalDateTime sinceDate);
}
