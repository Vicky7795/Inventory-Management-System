package com.stocksense.controller;

import com.stocksense.dto.ApiResponse;
import com.stocksense.entity.User;
import com.stocksense.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(userService.getAllUsers()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<User>> createUser(@Valid @RequestBody User user, Authentication authentication) {
        String performingUser = authentication != null ? authentication.getName() : "ADMIN";
        return ResponseEntity.ok(ApiResponse.success("User created successfully", userService.createUser(user, performingUser)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<User>> updateUserStatus(@PathVariable Long id, @RequestBody Map<String, String> body, Authentication authentication) {
        String status = body.getOrDefault("status", "ACTIVE");
        String performingUser = authentication != null ? authentication.getName() : "ADMIN";
        return ResponseEntity.ok(ApiResponse.success("User status updated", userService.updateUserStatus(id, status, performingUser)));
    }
}
