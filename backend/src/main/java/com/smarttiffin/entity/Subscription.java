package com.smarttiffin.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "subscriptions")
public class Subscription {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "customer_user_id") public User customer;
    @ManyToOne(optional = false) @JoinColumn(name = "meal_plan_id") public MealPlan mealPlan;
    @ManyToOne(optional = false) @JoinColumn(name = "address_id") public Address address;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public MealSession mealSession;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public PlanDuration duration;
    @Column(nullable = false) public LocalDate startDate;
    @Column(nullable = false) public LocalDate endDate;
    @Column(length = 500) public String preferences;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public SubscriptionStatus status = SubscriptionStatus.ACTIVE;
    public LocalDateTime createdAt = LocalDateTime.now();
    public Subscription() {}
}
