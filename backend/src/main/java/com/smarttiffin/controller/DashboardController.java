
package com.smarttiffin.controller;

import java.time.LocalDate;
import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smarttiffin.entity.Role;
import com.smarttiffin.repository.MealPlanRepository;
import com.smarttiffin.repository.PaymentRepository;
import com.smarttiffin.repository.UserRepository;
import com.smarttiffin.service.DeliveryService;
import com.smarttiffin.service.SubscriptionService;

@RestController
@RequestMapping("/api/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class DashboardController {

    private final UserRepository users;
    private final MealPlanRepository plans;
    private final SubscriptionService subscriptions;
    private final DeliveryService deliveries;
    private final PaymentRepository payments;

    public DashboardController(
            UserRepository users,
            MealPlanRepository plans,
            SubscriptionService subscriptions,
            DeliveryService deliveries,
            PaymentRepository payments) {
        this.users = users;
        this.plans = plans;
        this.subscriptions = subscriptions;
        this.deliveries = deliveries;
        this.payments = payments;
    }

    @GetMapping
    public Map<String, Object> summary() {
        long customers = users.findByRole(Role.CUSTOMER).size();

        return Map.of(
                "customers", customers,
                "activeSubscriptions", subscriptions.activeCount(),
                "activeMealPlans", plans.findByActiveTrueOrderByPriceAsc().size(),
                "todayDeliveries", deliveries.todayCount(),
                "paymentRecords", payments.count(),
                "today", LocalDate.now()
        );
    }
}
