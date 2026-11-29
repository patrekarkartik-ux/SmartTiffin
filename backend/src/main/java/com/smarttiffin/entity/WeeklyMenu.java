package com.smarttiffin.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "weekly_menus")
public class WeeklyMenu {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 120) public String title;
    @Column(nullable = false) public LocalDate weekStartDate;
    @Column(nullable = false) public boolean active = true;
    public WeeklyMenu() {}
}
