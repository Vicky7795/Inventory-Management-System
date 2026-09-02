package com.stocksense.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public class SaleRequest {

    private String customerName = "Walk-in Customer";
    private String paymentMethod = "CASH";

    @NotNull(message = "Warehouse ID is required for checkout")
    private Long warehouseId;

    @NotEmpty(message = "Sale items list cannot be empty")
    private List<SaleItemRequest> items;

    public SaleRequest() {}

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public Long getWarehouseId() { return warehouseId; }
    public void setWarehouseId(Long warehouseId) { this.warehouseId = warehouseId; }

    public List<SaleItemRequest> getItems() { return items; }
    public void setItems(List<SaleItemRequest> items) { this.items = items; }
}
