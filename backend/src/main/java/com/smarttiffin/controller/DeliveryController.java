package com.smarttiffin.controller;

import com.smarttiffin.entity.DeliveryStatus;
import com.smarttiffin.entity.Role;
import com.smarttiffin.repository.UserRepository;
import com.smarttiffin.service.DeliveryService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.time.LocalDate;
import java.util.*;

@RestController
public class DeliveryController {
    public record GenerateRequest(LocalDate date) {}
    public record AssignRequest(Long deliveryStaffId) {}
    public record StatusRequest(DeliveryStatus status) {}
    private final DeliveryService service; private final UserRepository users;
    public DeliveryController(DeliveryService service, UserRepository users) { this.service = service; this.users = users; }
    @PostMapping("/api/admin/deliveries/generate") @PreAuthorize("hasRole('ADMIN')")
    public Map<String,Object> generate(@RequestBody(required=false) GenerateRequest r) { return service.generate(r == null || r.date() == null ? LocalDate.now() : r.date()); }
    @GetMapping("/api/kitchen/deliveries/today") @PreAuthorize("hasAnyRole('ADMIN','KITCHEN_STAFF')")
    public List<Map<String,Object>> kitchenToday() { return service.kitchenToday(); }
    @PutMapping("/api/kitchen/deliveries/{id}/prepared") @PreAuthorize("hasAnyRole('ADMIN','KITCHEN_STAFF')")
    public Map<String,Object> prepared(@PathVariable Long id) { return service.markPrepared(id); }
    @GetMapping("/api/deliveries/my") @PreAuthorize("hasRole('CUSTOMER')")
    public List<Map<String,Object>> myHistory(Principal p) { return service.customerHistory(p.getName()); }
    @GetMapping("/api/deliveries/today") @PreAuthorize("hasAnyRole('ADMIN','DELIVERY_STAFF')")
    public List<Map<String,Object>> today(Principal p) { boolean admin = users.findByEmail(p.getName()).map(u -> u.role == Role.ADMIN).orElse(false); return service.todayForStaff(p.getName(), admin); }
    @PutMapping("/api/deliveries/{id}/assign") @PreAuthorize("hasRole('ADMIN')")
    public Map<String,Object> assign(@PathVariable Long id, @RequestBody AssignRequest r) { return service.assign(id, r.deliveryStaffId()); }
    @PutMapping("/api/deliveries/{id}/status") @PreAuthorize("hasRole('DELIVERY_STAFF')")
    public Map<String,Object> updateStatus(@PathVariable Long id, @RequestBody StatusRequest r, Principal p) { return service.updateDeliveryStatus(id, p.getName(), r.status()); }
    @GetMapping("/api/admin/delivery-staff") @PreAuthorize("hasRole('ADMIN')")
    public List<Map<String,Object>> staff() { return users.findByRole(Role.DELIVERY_STAFF).stream().map(u -> Map.<String,Object>of("id",u.id,"fullName",u.fullName,"email",u.email)).toList(); }
}
