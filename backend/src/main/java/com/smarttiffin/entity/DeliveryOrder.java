package com.smarttiffin.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_orders", uniqueConstraints = @UniqueConstraint(columnNames = {"subscription_id", "order_date"}))
public class DeliveryOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "subscription_id") public Subscription subscription;
    @Column(name = "order_date", nullable = false) public LocalDate orderDate;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public MealSession mealSession;
    @ManyToOne(optional = false) @JoinColumn(name = "address_id") public Address address;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) public DeliveryStatus status = DeliveryStatus.PENDING;
    @Column(length = 500) public String deliveryNote;
    public LocalDateTime createdAt = LocalDateTime.now();
    public DeliveryOrder() {}
}
