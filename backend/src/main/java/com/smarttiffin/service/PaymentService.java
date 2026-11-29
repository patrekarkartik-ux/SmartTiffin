
package com.smarttiffin.service;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smarttiffin.entity.Payment;
import com.smarttiffin.entity.PaymentStatus;
import com.smarttiffin.entity.Subscription;
import com.smarttiffin.entity.SubscriptionStatus;
import com.smarttiffin.entity.User;
import com.smarttiffin.repository.PaymentRepository;
import com.smarttiffin.repository.SubscriptionRepository;
import com.smarttiffin.repository.UserRepository;
import com.smarttiffin.util.ApiMapper;

@Service
public class PaymentService {

    private final PaymentRepository payments;
    private final SubscriptionRepository subscriptions;
    private final UserRepository users;

    public PaymentService(
            PaymentRepository payments,
            SubscriptionRepository subscriptions,
            UserRepository users) {
        this.payments = payments;
        this.subscriptions = subscriptions;
        this.users = users;
    }

    @Transactional
    public Map<String, Object> simulate(String email, Long subscriptionId) {

        User customer = users.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Customer not found"));

        Subscription s = subscriptions.findById(subscriptionId)
                .orElseThrow(() -> new NoSuchElementException("Subscription not found"));

        if (!s.customer.id.equals(customer.id)) {
            throw new SecurityException(
                    "You cannot pay for another customer's subscription"
            );
        }

        // Allow payment only for ACTIVE subscriptions
// Allow payment only for ACTIVE subscriptions
if (s.status != SubscriptionStatus.ACTIVE) {
    throw new IllegalArgumentException(
            "Payment is allowed only for active subscriptions"
    );
}

// Prevent duplicate payment for the same subscription
if (payments.existsBySubscription_IdAndStatus(
        subscriptionId, PaymentStatus.PAID)) {
    throw new IllegalArgumentException(
            "Payment already completed for this subscription"
    );
}
        Payment p = new Payment();
        p.customer = customer;
        p.subscription = s;
        p.amount = s.mealPlan.price;
        p.method = "DEMO";
        p.status = PaymentStatus.PAID;

        p.reference = "ST-DEMO-" +
                UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase(Locale.ROOT);

        return ApiMapper.payment(payments.save(p));
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> mine(String email) {

        User u = users.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        return payments.findByCustomer_IdOrderByPaidAtDesc(u.id)
                .stream()
                .map(ApiMapper::payment)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> all() {

        return payments.findAll()
                .stream()
                .map(ApiMapper::payment)
                .toList();
    }
}
