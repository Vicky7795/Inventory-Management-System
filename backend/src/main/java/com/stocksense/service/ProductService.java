package com.stocksense.service;

import com.stocksense.dto.ProductRequest;
import com.stocksense.entity.*;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final WarehouseRepository warehouseRepository;
    private final InventoryRepository inventoryRepository;
    private final StockMovementRepository stockMovementRepository;
    private final AuditLogService auditLogService;
    private final AlertService alertService;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository,
                          WarehouseRepository warehouseRepository, InventoryRepository inventoryRepository,
                          StockMovementRepository stockMovementRepository, AuditLogService auditLogService,
                          AlertService alertService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.warehouseRepository = warehouseRepository;
        this.inventoryRepository = inventoryRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.auditLogService = auditLogService;
        this.alertService = alertService;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    public Product getProductBySku(String sku) {
        return productRepository.findBySku(sku)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with SKU: " + sku));
    }

    public Product getProductByBarcode(String barcode) {
        return productRepository.findByBarcode(barcode)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with barcode: " + barcode));
    }

    @Transactional
    public Product createProduct(ProductRequest request, String performingUser) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new BadRequestException("Product with SKU '" + request.getSku() + "' already exists.");
        }
        if (request.getBarcode() != null && !request.getBarcode().isBlank() && productRepository.existsByBarcode(request.getBarcode())) {
            throw new BadRequestException("Product with barcode '" + request.getBarcode() + "' already exists.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        Product product = new Product();
        product.setSku(request.getSku());
        product.setBarcode(request.getBarcode());
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setCategory(category);
        product.setBrand(request.getBrand());
        product.setUnit(request.getUnit());
        product.setPurchasePrice(request.getPurchasePrice());
        product.setSellingPrice(request.getSellingPrice());
        product.setMinimumStock(request.getMinimumStock());
        product.setMaximumStock(request.getMaximumStock());
        product.setReorderLevel(request.getReorderLevel());
        product.setExpiryRequired(request.getExpiryRequired());
        product.setExpiryDate(request.getExpiryDate());
        product.setActive(request.getActive() != null ? request.getActive() : true);

        Product saved = productRepository.save(product);

        // Initial inventory setup if warehouse specified
        if (request.getInitialWarehouseId() != null) {
            Warehouse warehouse = warehouseRepository.findById(request.getInitialWarehouseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getInitialWarehouseId()));

            int initialQty = request.getInitialStock() != null ? request.getInitialStock() : 0;
            Inventory inventory = new Inventory(saved, warehouse, null, initialQty, 0);
            inventoryRepository.save(inventory);

            if (initialQty > 0) {
                StockMovement movement = new StockMovement(
                        saved, warehouse, MovementType.ADJUSTMENT, initialQty, "INITIAL_STOCK", saved.getId(), "Initial Stock Setup", performingUser
                );
                stockMovementRepository.save(movement);
            }

            alertService.checkAndCreateStockAlerts(saved, warehouse, initialQty);
        }

        auditLogService.logAction(null, performingUser, "CREATE_PRODUCT", "Product", saved.getId(), null, saved.getName() + " (SKU: " + saved.getSku() + ")");
        return saved;
    }

    @Transactional
    public Product updateProduct(Long id, ProductRequest request, String performingUser) {
        Product product = getProductById(id);
        String oldName = product.getName();

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setCategory(category);
        product.setBrand(request.getBrand());
        product.setUnit(request.getUnit());
        product.setPurchasePrice(request.getPurchasePrice());
        product.setSellingPrice(request.getSellingPrice());
        product.setMinimumStock(request.getMinimumStock());
        product.setMaximumStock(request.getMaximumStock());
        product.setReorderLevel(request.getReorderLevel());
        product.setExpiryRequired(request.getExpiryRequired());
        product.setExpiryDate(request.getExpiryDate());
        if (request.getActive() != null) {
            product.setActive(request.getActive());
        }

        Product saved = productRepository.save(product);
        auditLogService.logAction(null, performingUser, "UPDATE_PRODUCT", "Product", saved.getId(), oldName, saved.getName());
        return saved;
    }

    @Transactional
    public void deactivateProduct(Long id, String performingUser) {
        Product product = getProductById(id);
        product.setActive(false);
        productRepository.save(product);
        auditLogService.logAction(null, performingUser, "DEACTIVATE_PRODUCT", "Product", product.getId(), "ACTIVE", "INACTIVE");
    }
}
