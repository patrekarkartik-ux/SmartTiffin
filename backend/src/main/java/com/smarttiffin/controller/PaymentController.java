package com.smarttiffin.controller;

import com.smarttiffin.service.PaymentService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.*;

@RestController @RequestMapping("/api/payments")
public class PaymentController {
    public record SimulateRequest(Long subscriptionId) {}
    private final PaymentService service;
    public PaymentController(PaymentService service) { this.service = service; }
    @PostMapping("/simulate") @PreAuthorize("hasRole('CUSTOMER')") public Map<String,Object> simulate(@RequestBody SimulateRequest r, Principal p) { return service.simulate(p.getName(), r.subscriptionId()); }
    @GetMapping("/my") @PreAuthorize("hasRole('CUSTOMER')") public List<Map<String,Object>> mine(Principal p) { return service.mine(p.getName()); }
    @GetMapping @PreAuthorize("hasRole('ADMIN')") public List<Map<String,Object>> all() { return service.all(); }
}
