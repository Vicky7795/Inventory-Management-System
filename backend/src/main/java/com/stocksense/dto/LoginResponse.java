package com.stocksense.dto;

import com.stocksense.entity.UserRole;

public class LoginResponse {
    private String token;
    private Long id;
    private String name;
    private String email;
    private UserRole role;

    public LoginResponse() {}

    public LoginResponse(String token, Long id, String name, String email, UserRole role) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }
}
