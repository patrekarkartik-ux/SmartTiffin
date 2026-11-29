package com.smarttiffin.controller;

import com.smarttiffin.entity.PlanDuration;
import com.smarttiffin.service.MealPlanService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.*;

@RestController @RequestMapping("/api/meal-plans")
public class MealPlanController {
    public record PlanRequest(@NotBlank String name, String description, PlanDuration duration, @NotNull @DecimalMin("0.01") BigDecimal price, boolean active) {}
    private final MealPlanService service;
    public MealPlanController(MealPlanService service) { this.service = service; }
    @GetMapping public List<Map<String,Object>> list() { return service.list(false); }
    @GetMapping("/manage") @PreAuthorize("hasRole('ADMIN')") public List<Map<String,Object>> manage() { return service.list(true); }
    @PostMapping @PreAuthorize("hasRole('ADMIN')") public Map<String,Object> create(@Valid @RequestBody PlanRequest r) { return service.create(r.name(), r.description(), r.duration(), r.price()); }
    @PutMapping("/{id}") @PreAuthorize("hasRole('ADMIN')") public Map<String,Object> update(@PathVariable Long id, @Valid @RequestBody PlanRequest r) { return service.update(id, r.name(), r.description(), r.duration(), r.price(), r.active()); }
    @DeleteMapping("/{id}") @PreAuthorize("hasRole('ADMIN')") public Map<String,Object> delete(@PathVariable Long id) { service.delete(id); return Map.of("message", "Meal plan deactivated"); }
}
