package com.smarttiffin.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smarttiffin.entity.Address;
import com.smarttiffin.entity.MealPlan;
import com.smarttiffin.entity.MealSession;
import com.smarttiffin.entity.Subscription;
import com.smarttiffin.entity.SubscriptionStatus;
import com.smarttiffin.entity.User;
import com.smarttiffin.repository.AddressRepository;
import com.smarttiffin.repository.MealPlanRepository;
import com.smarttiffin.repository.SubscriptionRepository;
import com.smarttiffin.repository.UserRepository;
import com.smarttiffin.util.ApiMapper;

@Service
public class SubscriptionService {
    private final SubscriptionRepository subscriptions; private final MealPlanRepository plans;
    private final AddressRepository addresses; private final UserRepository users;
    public SubscriptionService(SubscriptionRepository subscriptions, MealPlanRepository plans, AddressRepository addresses, UserRepository users) {
        this.subscriptions = subscriptions; this.plans = plans; this.addresses = addresses; this.users = users;
    }
    @Transactional public Map<String,Object> create(String email, Long planId, MealSession session, String fullAddress,
            String city, String state, String pincode, String landmark, String preferences) {
        User customer = users.findByEmail(email).orElseThrow(() -> new NoSuchElementException("Customer not found"));
        MealPlan plan = plans.findById(planId).orElseThrow(() -> new NoSuchElementException("Meal plan not found"));
        if (!plan.active) throw new IllegalArgumentException("This meal plan is not active");
        Address address = new Address(); address.customer = customer; address.label = "Subscription address";
        address.fullAddress = fullAddress; address.city = city; address.state = state; address.pincode = pincode; address.landmark = landmark;
        address = addresses.save(address);
        LocalDate start = LocalDate.now();
        int days = switch (plan.duration) { case DAILY -> 1; case WEEKLY -> 7; case MONTHLY -> 30; };
        Subscription s = new Subscription(); s.customer = customer; s.mealPlan = plan; s.address = address;
        s.mealSession = session; s.duration = plan.duration; s.startDate = start; s.endDate = start.plusDays(days - 1L);
        s.preferences = preferences;
    s.status = SubscriptionStatus.PENDING;
        return ApiMapper.subscription(subscriptions.save(s));
    }
    @Transactional(readOnly = true) public List<Map<String,Object>> mine(String email) {
        User u = users.findByEmail(email).orElseThrow(() -> new NoSuchElementException("User not found"));
        return subscriptions.findByCustomer_IdOrderByCreatedAtDesc(u.id).stream().map(ApiMapper::subscription).toList();
    }
    @Transactional(readOnly = true) public List<Map<String,Object>> all() { return subscriptions.findAll().stream().map(ApiMapper::subscription).toList(); }
    @Transactional(readOnly = true) public List<Map<String,Object>> renewalReminders(String email) {
        User u = users.findByEmail(email).orElseThrow(() -> new NoSuchElementException("User not found"));
        LocalDate today = LocalDate.now();
        return subscriptions.findByCustomer_IdOrderByCreatedAtDesc(u.id).stream()
                .filter(s -> s.status == SubscriptionStatus.ACTIVE && !s.endDate.isBefore(today) && !s.endDate.isAfter(today.plusDays(3)))
                .map(s -> Map.<String,Object>of("subscriptionId", s.id, "planName", s.mealPlan.name,
                        "renewBy", s.endDate, "message", "Your " + s.mealPlan.name + " subscription is ending soon. Please renew."))
                .toList();
    }
    @Transactional public Map<String,Object> changeStatus(Long id, String email, SubscriptionStatus status, boolean admin) {
        Subscription s = subscriptions.findById(id).orElseThrow(() -> new NoSuchElementException("Subscription not found"));
        if (!admin && !s.customer.email.equalsIgnoreCase(email)) throw new SecurityException("You cannot change another customer's subscription");
        if (status == SubscriptionStatus.ACTIVE && s.endDate.isBefore(LocalDate.now())) throw new IllegalArgumentException("This subscription has expired. Create a new subscription.");
        s.status = status; return ApiMapper.subscription(subscriptions.save(s));
    }
    public long activeCount() { return subscriptions.countByStatus(SubscriptionStatus.ACTIVE); }
}
