package com.stocksense.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "suppliers")
public class Supplier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String companyName;
    private String phone;
    private String email;
    private String address;
    private Integer averageDeliveryDays = 3;
    private String status = "ACTIVE";

    public Supplier() {}

    public Supplier(Long id, String name, String companyName, String phone, String email, String address, Integer averageDeliveryDays, String status) {
        this.id = id;
        this.name = name;
        this.companyName = companyName;
        this.phone = phone;
        this.email = email;
        this.address = address;
        this.averageDeliveryDays = averageDeliveryDays;
        this.status = status;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public Integer getAverageDeliveryDays() { return averageDeliveryDays; }
    public void setAverageDeliveryDays(Integer averageDeliveryDays) { this.averageDeliveryDays = averageDeliveryDays; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
