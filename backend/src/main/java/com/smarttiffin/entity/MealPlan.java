package com.smarttiffin.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "meal_plans")
public class MealPlan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 120) public String name;
    @Column(length = 500) public String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public PlanDuration duration;
    @Column(nullable = false, precision = 10, scale = 2) public BigDecimal price;
    @Column(nullable = false) public boolean active = true;
    public LocalDateTime createdAt = LocalDateTime.now();
    public MealPlan() {}
}
