package com.smarttiffin.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smarttiffin.entity.MealSession;
import com.smarttiffin.service.MenuService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@RestController @RequestMapping("/api/menus")
public class MenuController {
    public record WeeklyMenuRequest(@NotBlank String title, @NotNull LocalDate weekStartDate) {}
    public record MenuItemRequest(@NotBlank String dayOfWeek, @NotNull MealSession session, @NotBlank String name,
                                  String description, boolean vegetarian, String imageUrl) {}
    private final MenuService service;
    public MenuController(MenuService service) { this.service = service; }
    @GetMapping("/weekly") public List<Map<String,Object>> weekly() { return service.weekly(); }
    @PostMapping("/weekly") @PreAuthorize("hasRole('ADMIN')") public Map<String,Object> create(@Valid @RequestBody WeeklyMenuRequest r) { return service.createWeekly(r.title(), r.weekStartDate()); }
    @PostMapping("/weekly/{id}/items") @PreAuthorize("hasRole('ADMIN')") public Map<String,Object> addItem(@PathVariable Long id, @Valid @RequestBody MenuItemRequest r) {
        return service.addItem(id, r.dayOfWeek(), r.session(), r.name(), r.description(), r.vegetarian(), r.imageUrl());
    }

@PutMapping("/weekly/{id}")
@PreAuthorize("hasRole('ADMIN')")
public Map<String,Object> update(
        @PathVariable Long id,
        @Valid @RequestBody WeeklyMenuRequest r) {
    return service.updateWeekly(id, r.title(), r.weekStartDate());
}
@PutMapping("/items/{itemId}")
@PreAuthorize("hasRole('ADMIN')")
public Map<String,Object> updateItem(
        @PathVariable Long itemId,
        @Valid @RequestBody MenuItemRequest r) {

    return service.updateItem(
        itemId,
        r.dayOfWeek(),
        r.session(),
        r.name(),
        r.description(),
        r.vegetarian(),
        r.imageUrl()
    );
}

@org.springframework.web.bind.annotation.DeleteMapping("/items/{itemId}")
@PreAuthorize("hasRole('ADMIN')")
public Map<String,Object> deleteItem(@PathVariable Long itemId) {
    return service.deleteItem(itemId);
}
@org.springframework.web.bind.annotation.DeleteMapping("/weekly/{id}")
@PreAuthorize("hasRole('ADMIN')")
public Map<String, Object> delete(@PathVariable Long id) {
    return service.deleteWeekly(id);
}
}

