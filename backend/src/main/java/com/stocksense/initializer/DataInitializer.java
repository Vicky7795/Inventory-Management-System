package com.stocksense.initializer;

import com.stocksense.entity.*;
import com.stocksense.repository.*;
import com.stocksense.service.AlertService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;
    private final WarehouseLocationRepository locationRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SaleRepository saleRepository;
    private final StockMovementRepository movementRepository;
    private final PasswordEncoder passwordEncoder;
    private final AlertService alertService;

    public DataInitializer(UserRepository userRepository, CategoryRepository categoryRepository,
                           SupplierRepository supplierRepository, WarehouseRepository warehouseRepository,
                           WarehouseLocationRepository locationRepository, ProductRepository productRepository,
                           InventoryRepository inventoryRepository, PurchaseOrderRepository purchaseOrderRepository,
                           SaleRepository saleRepository, StockMovementRepository movementRepository,
                           PasswordEncoder passwordEncoder, AlertService alertService) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.supplierRepository = supplierRepository;
        this.warehouseRepository = warehouseRepository;
        this.locationRepository = locationRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.saleRepository = saleRepository;
        this.movementRepository = movementRepository;
        this.passwordEncoder = passwordEncoder;
        this.alertService = alertService;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return; // Data already initialized
        }

        // 1. Users
        String encodedPassword = passwordEncoder.encode("password123");
        User admin = userRepository.save(new User(null, "Admin User", "admin@stocksense.com", encodedPassword, UserRole.ADMIN, "ACTIVE"));
        User manager = userRepository.save(new User(null, "Inventory Manager", "manager@stocksense.com", encodedPassword, UserRole.INVENTORY_MANAGER, "ACTIVE"));
        User sales = userRepository.save(new User(null, "Sales Staff", "sales@stocksense.com", encodedPassword, UserRole.SALES_STAFF, "ACTIVE"));
        User warehouseStaff = userRepository.save(new User(null, "Warehouse Operator", "warehouse@stocksense.com", encodedPassword, UserRole.WAREHOUSE_STAFF, "ACTIVE"));

        // 2. Categories
        Category catElectronics = categoryRepository.save(new Category(null, "Electronics", "Computers, peripherals and consumer tech"));
        Category catPharma = categoryRepository.save(new Category(null, "Pharmaceuticals", "Medicines, healthcare supplements and first aid"));
        Category catOffice = categoryRepository.save(new Category(null, "Office Supplies", "Paper, stationery and organization tools"));
        Category catGroceries = categoryRepository.save(new Category(null, "Groceries", "Packaged foods, beverages and essentials"));
        Category catApparel = categoryRepository.save(new Category(null, "Apparel", "Workwear, uniforms and merchandise"));

        // 3. Suppliers (India-focused)
        Supplier supTech = supplierRepository.save(new Supplier(null, "TechDistributors India Pvt Ltd", "TechDistributors National", "+91-98765-43210", "sales@techdist.in", "100 BKC, Bandra East, Mumbai, Maharashtra", 3, "ACTIVE"));
        Supplier supPharma = supplierRepository.save(new Supplier(null, "Apex Healthcare India", "Apex Pharma", "+91-98765-43211", "orders@apexpharma.in", "45 Electronic City, Bengaluru, Karnataka", 4, "ACTIVE"));
        Supplier supPaper = supplierRepository.save(new Supplier(null, "Global Paper & Stationers", "Global Paper Corp", "+91-98765-43212", "supply@globalpaper.in", "12 Okhla Industrial Area, New Delhi", 2, "ACTIVE"));
        Supplier supFoods = supplierRepository.save(new Supplier(null, "Organic Foods India Ltd", "Organic India", "+91-98765-43213", "sales@organicfoods.in", "88 Gachibowli Tech Park, Hyderabad, Telangana", 5, "ACTIVE"));
        Supplier supMetro = supplierRepository.save(new Supplier(null, "Metro Logistics & Supply", "Metro Goods India", "+91-98765-43214", "contact@metrologistics.in", "300 Freight Complex, Chennai, Tamil Nadu", 3, "ACTIVE"));

        // 4. Warehouses & Locations (India-focused)
        Warehouse whCDC = warehouseRepository.save(new Warehouse(null, "Central Distribution Hub - Mumbai", "Building A, Bhiwandi Logistics Park, Mumbai MH", "Rajesh Kumar", "ACTIVE"));
        Warehouse whNorth = warehouseRepository.save(new Warehouse(null, "North Zone Depot - NCR", "Sector 18, Industrial Area, Gurgaon HR", "Suresh Sharma", "ACTIVE"));

        WarehouseLocation locA1 = locationRepository.save(new WarehouseLocation(null, whCDC, "A", "1", "01"));
        WarehouseLocation locA2 = locationRepository.save(new WarehouseLocation(null, whCDC, "A", "2", "05"));
        WarehouseLocation locB1 = locationRepository.save(new WarehouseLocation(null, whNorth, "B", "1", "10"));

        // 5. 30+ Products (INR prices)
        List<ProductData> seedProducts = List.of(
                new ProductData("SKU-EL-101", "8901001001", "Wireless Optical Mouse", "2.4GHz Ergonomic Mouse", catElectronics, "Logitech", "Pcs", new BigDecimal("450.00"), new BigDecimal("899.00"), 15, 200, 20, false, null),
                new ProductData("SKU-EL-102", "8901001002", "Mechanical Keyboard", "RGB Backlit Tactile Keyboard", catElectronics, "Corsair", "Pcs", new BigDecimal("2500.00"), new BigDecimal("4999.00"), 10, 100, 15, false, null),
                new ProductData("SKU-EL-103", "8901001003", "27-inch 4K Monitor", "IPS Ultra HD Display Monitor", catElectronics, "Dell", "Pcs", new BigDecimal("18000.00"), new BigDecimal("32000.00"), 5, 50, 8, false, null),
                new ProductData("SKU-EL-104", "8901001004", "USB-C Fast Charger", "65W GaN Power Adapter", catElectronics, "Anker", "Pcs", new BigDecimal("650.00"), new BigDecimal("1299.00"), 25, 300, 30, false, null),
                new ProductData("SKU-EL-105", "8901001005", "Noise Cancelling Headphones", "Bluetooth Over-Ear Headphones", catElectronics, "Sony", "Pcs", new BigDecimal("6500.00"), new BigDecimal("14999.00"), 8, 80, 12, false, null),
                new ProductData("SKU-EL-106", "8901001006", "HD Web Camera 1080p", "Auto-focus Streaming Webcam", catElectronics, "Logitech", "Pcs", new BigDecimal("1800.00"), new BigDecimal("3499.00"), 12, 150, 15, false, null),
                new ProductData("SKU-EL-107", "8901001007", "External SSD 1TB", "Portable NVMe High Speed SSD", catElectronics, "SanDisk", "Pcs", new BigDecimal("4500.00"), new BigDecimal("7999.00"), 10, 100, 15, false, null),

                new ProductData("SKU-PH-201", "8902002001", "Paracetamol 500mg", "Pain reliever and fever reducer 100s", catPharma, "Bayer", "Box", new BigDecimal("40.00"), new BigDecimal("85.00"), 30, 500, 40, true, LocalDate.now().plusMonths(12)),
                new ProductData("SKU-PH-202", "8902002002", "Vitamin C 1000mg", "Immune support chewable tablets 60s", catPharma, "Nature Made", "Bottle", new BigDecimal("250.00"), new BigDecimal("499.00"), 20, 300, 25, true, LocalDate.now().plusMonths(18)),
                new ProductData("SKU-PH-203", "8902002003", "Digital Thermometer", "Instant read oral/underarm thermometer", catPharma, "Omron", "Pcs", new BigDecimal("450.00"), new BigDecimal("850.00"), 15, 200, 20, false, null),
                new ProductData("SKU-PH-204", "8902002004", "Antiseptic Liquid 500ml", "First aid cleansing disinfectant solution", catPharma, "Dettol", "Bottle", new BigDecimal("120.00"), new BigDecimal("249.00"), 25, 400, 30, true, LocalDate.now().plusMonths(24)),
                new ProductData("SKU-PH-205", "8902002005", "N95 Respirator Masks", "Pack of 20 protective face masks", catPharma, "3M", "Pack", new BigDecimal("350.00"), new BigDecimal("750.00"), 40, 600, 50, true, LocalDate.now().plusDays(15)),
                new ProductData("SKU-PH-206", "8902002006", "Omega 3 Fish Oil", "1000mg Softgels 120 count", catPharma, "Nordic", "Bottle", new BigDecimal("650.00"), new BigDecimal("1250.00"), 15, 250, 20, true, LocalDate.now().plusMonths(10)),

                new ProductData("SKU-OF-301", "8903003001", "A4 Printing Paper Ream", "500 sheets 80gsm white paper", catOffice, "PaperOne", "Ream", new BigDecimal("220.00"), new BigDecimal("350.00"), 50, 1000, 60, false, null),
                new ProductData("SKU-OF-302", "8903003002", "Gel Pen Pack 12s", "0.5mm Smooth Black Gel Ink Pens", catOffice, "Pilot", "Pack", new BigDecimal("120.00"), new BigDecimal("249.00"), 30, 400, 35, false, null),
                new ProductData("SKU-OF-303", "8903003003", "Heavy Duty Stapler", "Capacity 100 sheets metal stapler", catOffice, "Bostitch", "Pcs", new BigDecimal("450.00"), new BigDecimal("899.00"), 10, 100, 15, false, null),
                new ProductData("SKU-OF-304", "8903003004", "Sticky Notes 3x3", "Yellow sticky memo pads 12 pack", catOffice, "Post-It", "Pack", new BigDecimal("180.00"), new BigDecimal("399.00"), 25, 300, 30, false, null),
                new ProductData("SKU-OF-305", "8903003005", "File Folders Letter Size", "Manila document folders 100 count", catOffice, "Smead", "Box", new BigDecimal("550.00"), new BigDecimal("999.00"), 15, 200, 20, false, null),
                new ProductData("SKU-OF-306", "8903003006", "Dry Erase Markers", "Assorted colors 8-pack white board markers", catOffice, "Expo", "Pack", new BigDecimal("190.00"), new BigDecimal("399.00"), 20, 300, 25, false, null),

                new ProductData("SKU-GR-401", "8904004001", "Organic Green Tea 100s", "100% Organic Antioxidant Tea Bags", catGroceries, "Twinings", "Box", new BigDecimal("280.00"), new BigDecimal("499.00"), 20, 300, 25, true, LocalDate.now().plusMonths(8)),
                new ProductData("SKU-GR-402", "8904004002", "Extra Virgin Olive Oil 1L", "Cold Pressed Italian Olive Oil", catGroceries, "Bertolli", "Bottle", new BigDecimal("650.00"), new BigDecimal("1199.00"), 15, 200, 20, true, LocalDate.now().plusMonths(14)),
                new ProductData("SKU-GR-403", "8904004003", "Dark Chocolate 70%", "Organic Cocoa Bar 100g", catGroceries, "Lindt", "Pcs", new BigDecimal("120.00"), new BigDecimal("249.00"), 40, 500, 50, true, LocalDate.now().plusMonths(6)),
                new ProductData("SKU-GR-404", "8904004004", "Whole Roasted Almonds", "Unsalted Raw Almonds 500g", catGroceries, "Kirkland", "Bag", new BigDecimal("380.00"), new BigDecimal("750.00"), 25, 300, 30, true, LocalDate.now().plusMonths(9)),
                new ProductData("SKU-GR-405", "8904004005", "Sparkling Water 12-Pack", "Lemon Flavored Zero Calorie Soda", catGroceries, "LaCroix", "Case", new BigDecimal("250.00"), new BigDecimal("499.00"), 30, 400, 35, true, LocalDate.now().plusMonths(12)),

                new ProductData("SKU-AP-501", "8905005001", "Cotton Crewneck T-Shirt", "100% Combed Cotton Unisex Shirt", catApparel, "Gildan", "Pcs", new BigDecimal("220.00"), new BigDecimal("499.00"), 50, 600, 60, false, null),
                new ProductData("SKU-AP-502", "8905005002", "High Visibility Safety Vest", "Reflective Neon Yellow Work Vest", catApparel, "KwikSafety", "Pcs", new BigDecimal("350.00"), new BigDecimal("799.00"), 20, 250, 25, false, null),
                new ProductData("SKU-AP-503", "8905005003", "Heavy Duty Work Gloves", "Cut Resistant Leather Work Gloves", catApparel, "Mechanix", "Pair", new BigDecimal("450.00"), new BigDecimal("999.00"), 25, 300, 30, false, null),
                new ProductData("SKU-AP-504", "8905005004", "Waterproof Rain Jacket", "Breathable Lightweight Hooded Coat", catApparel, "Columbia", "Pcs", new BigDecimal("1450.00"), new BigDecimal("2999.00"), 10, 150, 15, false, null),
                new ProductData("SKU-AP-505", "8905005005", "Steel Toe Work Boots", "Slip resistant safety footwear", catApparel, "Timberland", "Pair", new BigDecimal("2200.00"), new BigDecimal("4499.00"), 8, 80, 12, false, null)
        );

        List<Product> createdProducts = new ArrayList<>();
        for (ProductData pd : seedProducts) {
            Product p = new Product();
            p.setSku(pd.sku);
            p.setBarcode(pd.barcode);
            p.setName(pd.name);
            p.setDescription(pd.description);
            p.setCategory(pd.category);
            p.setBrand(pd.brand);
            p.setUnit(pd.unit);
            p.setPurchasePrice(pd.purchasePrice);
            p.setSellingPrice(pd.sellingPrice);
            p.setMinimumStock(pd.minStock);
            p.setMaximumStock(pd.maxStock);
            p.setReorderLevel(pd.reorderLevel);
            p.setExpiryRequired(pd.expiryRequired);
            p.setExpiryDate(pd.expiryDate);
            p.setActive(true);
            createdProducts.add(productRepository.save(p));
        }

        // 6. Inventory Levels
        int index = 0;
        for (Product p : createdProducts) {
            int qtyCDC = 40 + (index % 10) * 8;
            int qtyNorth = 20 + (index % 5) * 5;

            if (p.getSku().equals("SKU-EL-103")) { // 4K Monitor
                qtyCDC = 3;
                qtyNorth = 0;
            } else if (p.getSku().equals("SKU-EL-105")) { // Headphones
                qtyCDC = 0;
                qtyNorth = 0;
            } else if (p.getSku().equals("SKU-PH-205")) { // N95 Masks
                qtyCDC = 8;
                qtyNorth = 2;
            }

            Inventory invCDC = inventoryRepository.save(new Inventory(p, whCDC, locA1, qtyCDC, 0));
            Inventory invNorth = inventoryRepository.save(new Inventory(p, whNorth, locB1, qtyNorth, 0));

            movementRepository.save(new StockMovement(p, whCDC, MovementType.PURCHASE, qtyCDC, "SEED", null, "Initial Inventory Seed", "SYSTEM"));
            movementRepository.save(new StockMovement(p, whNorth, MovementType.PURCHASE, qtyNorth, "SEED", null, "Initial Inventory Seed", "SYSTEM"));

            alertService.checkAndCreateStockAlerts(p, whCDC, invCDC.getAvailableQuantity());
            alertService.checkAndCreateStockAlerts(p, whNorth, invNorth.getAvailableQuantity());
            index++;
        }

        // 7. Seed Past Purchase Orders (INR)
        PurchaseOrder po1 = new PurchaseOrder();
        po1.setSupplier(supTech);
        po1.setWarehouse(whCDC);
        po1.setStatus(POStatus.RECEIVED);
        po1.setOrderDate(LocalDate.now().minusDays(10));
        po1.setExpectedDeliveryDate(LocalDate.now().minusDays(7));
        po1.setCreatedBy("manager@stocksense.com");
        po1.addItem(new PurchaseOrderItem(createdProducts.get(0), 50, new BigDecimal("450.00")));
        po1.addItem(new PurchaseOrderItem(createdProducts.get(1), 20, new BigDecimal("2500.00")));
        po1.setTotalAmount(new BigDecimal("72500.00"));
        purchaseOrderRepository.save(po1);

        PurchaseOrder po2 = new PurchaseOrder();
        po2.setSupplier(supPaper);
        po2.setWarehouse(whCDC);
        po2.setStatus(POStatus.ORDERED);
        po2.setOrderDate(LocalDate.now().minusDays(2));
        po2.setExpectedDeliveryDate(LocalDate.now().plusDays(2));
        po2.setCreatedBy("manager@stocksense.com");
        po2.addItem(new PurchaseOrderItem(createdProducts.get(13), 100, new BigDecimal("220.00")));
        po2.setTotalAmount(new BigDecimal("22000.00"));
        purchaseOrderRepository.save(po2);

        // 8. Seed Historical Sales (INR)
        for (int day = 15; day >= 1; day--) {
            Sale sale = new Sale();
            sale.setInvoiceNumber("INV-SEED-" + (2000 + day));
            sale.setCustomerName("Retail Customer #" + day);
            sale.setPaymentMethod(day % 2 == 0 ? "CARD" : "CASH");
            sale.setSoldBy("sales@stocksense.com");
            sale.setStatus("COMPLETED");

            Product p1 = createdProducts.get(day % createdProducts.size());
            Product p2 = createdProducts.get((day + 3) % createdProducts.size());

            SaleItem item1 = new SaleItem(p1, 2 + (day % 3), p1.getSellingPrice());
            SaleItem item2 = new SaleItem(p2, 1 + (day % 2), p2.getSellingPrice());
            sale.addItem(item1);
            sale.addItem(item2);

            sale.setTotalAmount(item1.getTotalPrice().add(item2.getTotalPrice()));
            saleRepository.save(sale);
        }
    }

    private record ProductData(String sku, String barcode, String name, String description, Category category, String brand, String unit, BigDecimal purchasePrice, BigDecimal sellingPrice, Integer minStock, Integer maxStock, Integer reorderLevel, Boolean expiryRequired, LocalDate expiryDate) {}
}
