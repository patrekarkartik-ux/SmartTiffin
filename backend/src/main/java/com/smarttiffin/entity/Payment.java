package com.smarttiffin.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "customer_user_id") public User customer;
    @ManyToOne(optional = false) @JoinColumn(name = "subscription_id") public Subscription subscription;
    @Column(nullable = false, precision = 10, scale = 2) public BigDecimal amount;
    @Column(nullable = false, length = 30) public String method = "DEMO";
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public PaymentStatus status = PaymentStatus.PAID;
    @Column(nullable = false, unique = true, length = 80) public String reference;
    public LocalDateTime paidAt = LocalDateTime.now();
    public Payment() {}
}
