package com.stocksense.service;

import com.stocksense.entity.Supplier;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.SupplierRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupplierService {

    private final SupplierRepository supplierRepository;
    private final AuditLogService auditLogService;

    public SupplierService(SupplierRepository supplierRepository, AuditLogService auditLogService) {
        this.supplierRepository = supplierRepository;
        this.auditLogService = auditLogService;
    }

    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }

    public Supplier getSupplierById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + id));
    }

    public Supplier createSupplier(Supplier supplier, String performingUser) {
        Supplier saved = supplierRepository.save(supplier);
        auditLogService.logAction(null, performingUser, "CREATE_SUPPLIER", "Supplier", saved.getId(), null, saved.getName());
        return saved;
    }

    public Supplier updateSupplier(Long id, Supplier details, String performingUser) {
        Supplier supplier = getSupplierById(id);
        supplier.setName(details.getName());
        supplier.setCompanyName(details.getCompanyName());
        supplier.setPhone(details.getPhone());
        supplier.setEmail(details.getEmail());
        supplier.setAddress(details.getAddress());
        supplier.setAverageDeliveryDays(details.getAverageDeliveryDays());
        supplier.setStatus(details.getStatus());
        Supplier saved = supplierRepository.save(supplier);
        auditLogService.logAction(null, performingUser, "UPDATE_SUPPLIER", "Supplier", saved.getId(), null, saved.getName());
        return saved;
    }
}
