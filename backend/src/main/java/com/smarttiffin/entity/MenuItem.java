package com.smarttiffin.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "menu_items")
public class MenuItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "weekly_menu_id") public WeeklyMenu weeklyMenu;
    @Column(nullable = false, length = 20) public String dayOfWeek;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public MealSession session;
    @Column(nullable = false, length = 120) public String name;
    @Column(length = 500) public String description;
    @Column(nullable = false) public boolean vegetarian = true;
    @Column(length = 500) public String imageUrl;
    public MenuItem() {}
}
