package com.stocksense.dto;

public class InventoryHealthResponse {

    private Long productId;
    private String productName;
    private String sku;
    private Integer score; // 0 to 100
    private String healthStatus; // Healthy (>=80), Needs Attention (50-79), Critical (<50)
    private Integer stockLevelScore;
    private Integer demandScore;
    private Integer expiryRiskScore;
    private Integer supplierReliabilityScore;
    private String primaryIssue;

    public InventoryHealthResponse() {}

    public InventoryHealthResponse(Long productId, String productName, String sku, Integer score, String healthStatus,
                                   Integer stockLevelScore, Integer demandScore, Integer expiryRiskScore,
                                   Integer supplierReliabilityScore, String primaryIssue) {
        this.productId = productId;
        this.productName = productName;
        this.sku = sku;
        this.score = score;
        this.healthStatus = healthStatus;
        this.stockLevelScore = stockLevelScore;
        this.demandScore = demandScore;
        this.expiryRiskScore = expiryRiskScore;
        this.supplierReliabilityScore = supplierReliabilityScore;
        this.primaryIssue = primaryIssue;
    }

    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public String getSku() { return sku; }
    public Integer getScore() { return score; }
    public String getHealthStatus() { return healthStatus; }
    public Integer getStockLevelScore() { return stockLevelScore; }
    public Integer getDemandScore() { return demandScore; }
    public Integer getExpiryRiskScore() { return expiryRiskScore; }
    public Integer getSupplierReliabilityScore() { return supplierReliabilityScore; }
    public String getPrimaryIssue() { return primaryIssue; }
}
