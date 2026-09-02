package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.dto.StockTransferRequest;
import com.stocksense.entity.StockTransfer;
import com.stocksense.service.TransferService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transfers")
public class TransferController {

    private final TransferService transferService;

    public TransferController(TransferService transferService) {
        this.transferService = transferService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<StockTransfer>>> getAllTransfers() {
        return ResponseEntity.ok(ApiResponse.success(transferService.getAllTransfers()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF')")
    public ResponseEntity<ApiResponse<StockTransfer>> transferStock(@Valid @RequestBody StockTransferRequest request, Authentication authentication) {
        String performingUser = authentication != null ? authentication.getName() : "SYSTEM";
        return ResponseEntity.ok(ApiResponse.success("Stock transfer completed", transferService.transferStock(request, performingUser)));
    }
}
