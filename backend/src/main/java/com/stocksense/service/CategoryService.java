package com.stocksense.service;

import com.stocksense.entity.Category;
import com.stocksense.exception.BadRequestException;
import com.stocksense.exception.ResourceNotFoundException;
import com.stocksense.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final AuditLogService auditLogService;

    public CategoryService(CategoryRepository categoryRepository, AuditLogService auditLogService) {
        this.categoryRepository = categoryRepository;
        this.auditLogService = auditLogService;
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category createCategory(Category category, String performingUser) {
        categoryRepository.findByName(category.getName()).ifPresent(c -> {
            throw new BadRequestException("Category with name '" + category.getName() + "' already exists.");
        });
        Category saved = categoryRepository.save(category);
        auditLogService.logAction(null, performingUser, "CREATE_CATEGORY", "Category", saved.getId(), null, saved.getName());
        return saved;
    }

    public Category updateCategory(Long id, Category details, String performingUser) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        category.setName(details.getName());
        category.setDescription(details.getDescription());
        Category saved = categoryRepository.save(category);
        auditLogService.logAction(null, performingUser, "UPDATE_CATEGORY", "Category", saved.getId(), null, saved.getName());
        return saved;
    }
}
