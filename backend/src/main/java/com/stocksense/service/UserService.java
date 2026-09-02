package com.stocksense.service;

import com.stocksense.entity.User;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User createUser(User user, String performingUser) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new BadRequestException("Email " + user.getEmail() + " is already in use.");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User saved = userRepository.save(user);

        auditLogService.logAction(null, performingUser, "CREATE_USER", "User", saved.getId(), null, saved.getEmail() + " (" + saved.getRole() + ")");
        return saved;
    }

    public User updateUserStatus(Long userId, String status, String performingUser) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        String oldStatus = user.getStatus();
        user.setStatus(status);
        User saved = userRepository.save(user);

        auditLogService.logAction(null, performingUser, "UPDATE_USER_STATUS", "User", saved.getId(), oldStatus, status);
        return saved;
    }
}
