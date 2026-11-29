package com.smarttiffin.controller;

import java.security.Principal;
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
import com.smarttiffin.entity.SubscriptionStatus;
import com.smarttiffin.service.SubscriptionService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@RestController @RequestMapping("/api/subscriptions")
public class SubscriptionController {
    public record CreateRequest(@NotNull Long mealPlanId, @NotNull MealSession mealSession,
            @NotBlank String fullAddress, @NotBlank String city, String state,
            @NotBlank String pincode, String landmark, String preferences) {}
    private final SubscriptionService service;
    public SubscriptionController(SubscriptionService service) { this.service = service; }
    @PostMapping @PreAuthorize("hasRole('CUSTOMER')") public Map<String,Object> create(@Valid @RequestBody CreateRequest r, Principal p) {
        return service.create(p.getName(), r.mealPlanId(), r.mealSession(), r.fullAddress(), r.city(), r.state(), r.pincode(), r.landmark(), r.preferences());
    }
    @GetMapping("/my") @PreAuthorize("hasRole('CUSTOMER')") public List<Map<String,Object>> mine(Principal p) { return service.mine(p.getName()); }
    @GetMapping("/renewal-reminders/my") @PreAuthorize("hasRole('CUSTOMER')") public List<Map<String,Object>> reminders(Principal p) { return service.renewalReminders(p.getName()); }
    @GetMapping @PreAuthorize("hasRole('ADMIN')") public List<Map<String,Object>> all() { return service.all(); }
    @PutMapping("/{id}/pause") @PreAuthorize("hasRole('CUSTOMER')") public Map<String,Object> pause(@PathVariable Long id, Principal p) { return service.changeStatus(id, p.getName(), SubscriptionStatus.PAUSED, false); }
    @PutMapping("/{id}/resume") @PreAuthorize("hasRole('CUSTOMER')") public Map<String,Object> resume(@PathVariable Long id, Principal p) { return service.changeStatus(id, p.getName(), SubscriptionStatus.ACTIVE, false); }
    @PutMapping("/{id}/approve")
@PreAuthorize("hasRole('ADMIN')")
public Map<String,Object> approve(@PathVariable Long id) {
    return service.changeStatus(id, null, SubscriptionStatus.ACTIVE, true);
}

@PutMapping("/{id}/reject")
@PreAuthorize("hasRole('ADMIN')")
public Map<String,Object> reject(@PathVariable Long id) {
    return service.changeStatus(id, null, SubscriptionStatus.REJECTED, true);
}}
