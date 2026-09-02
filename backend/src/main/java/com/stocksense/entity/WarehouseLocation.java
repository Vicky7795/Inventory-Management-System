package com.stocksense.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "warehouse_locations")
public class WarehouseLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "warehouse_id", nullable = false)
    private Warehouse warehouse;

    private String rack;
    private String shelf;
    private String bin;

    public WarehouseLocation() {}

    public WarehouseLocation(Long id, Warehouse warehouse, String rack, String shelf, String bin) {
        this.id = id;
        this.warehouse = warehouse;
        this.rack = rack;
        this.shelf = shelf;
        this.bin = bin;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Warehouse getWarehouse() { return warehouse; }
    public void setWarehouse(Warehouse warehouse) { this.warehouse = warehouse; }

    public String getRack() { return rack; }
    public void setRack(String rack) { this.rack = rack; }

    public String getShelf() { return shelf; }
    public void setShelf(String shelf) { this.shelf = shelf; }

    public String getBin() { return bin; }
    public void setBin(String bin) { this.bin = bin; }

    public String getFormattedLocation() {
        return (rack != null ? "Rack " + rack : "") +
               (shelf != null ? ", Shelf " + shelf : "") +
               (bin != null ? ", Bin " + bin : "");
    }
}
