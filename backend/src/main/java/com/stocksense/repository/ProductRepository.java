package com.stocksense.repository;

import com.stocksense.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySku(String sku);
    Optional<Product> findByBarcode(String barcode);
    Boolean existsBySku(String sku);
    Boolean existsByBarcode(String barcode);
    List<Product> findByCategoryId(Long categoryId);
    List<Product> findByActiveTrue();

    @Query("SELECT p FROM Product p WHERE p.expiryRequired = true AND p.expiryDate IS NOT NULL AND p.expiryDate <= :targetDate")
    List<Product> findExpiringSoon(LocalDate targetDate);
}
