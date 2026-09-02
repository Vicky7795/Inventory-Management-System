package com.stocksense.service;

import com.stocksense.entity.Warehouse;
import com.stocksense.entity.WarehouseLocation;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.WarehouseLocationRepository;
import com.stocksense.repository.WarehouseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;
    private final WarehouseLocationRepository warehouseLocationRepository;
    private final AuditLogService auditLogService;

    public WarehouseService(WarehouseRepository warehouseRepository, WarehouseLocationRepository warehouseLocationRepository, AuditLogService auditLogService) {
        this.warehouseRepository = warehouseRepository;
        this.warehouseLocationRepository = warehouseLocationRepository;
        this.auditLogService = auditLogService;
    }

    public List<Warehouse> getAllWarehouses() {
        return warehouseRepository.findAll();
    }

    public Warehouse getWarehouseById(Long id) {
        return warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + id));
    }

    public Warehouse createWarehouse(Warehouse warehouse, String performingUser) {
        Warehouse saved = warehouseRepository.save(warehouse);
        auditLogService.logAction(null, performingUser, "CREATE_WAREHOUSE", "Warehouse", saved.getId(), null, saved.getName());
        return saved;
    }

    public List<WarehouseLocation> getLocationsByWarehouseId(Long warehouseId) {
        return warehouseLocationRepository.findByWarehouseId(warehouseId);
    }

    public WarehouseLocation createLocation(Long warehouseId, String rack, String shelf, String bin, String performingUser) {
        Warehouse warehouse = getWarehouseById(warehouseId);
        WarehouseLocation loc = new WarehouseLocation(null, warehouse, rack, shelf, bin);
        WarehouseLocation saved = warehouseLocationRepository.save(loc);
        auditLogService.logAction(null, performingUser, "CREATE_WAREHOUSE_LOCATION", "WarehouseLocation", saved.getId(), null, saved.getFormattedLocation());
        return saved;
    }
}
