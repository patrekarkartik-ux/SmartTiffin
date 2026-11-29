package com.smarttiffin.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 100) public String fullName;
    @Column(nullable = false, unique = true, length = 150) public String email;
    @Column(nullable = false) public String password;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) public Role role;
    @Column(nullable = false) public boolean enabled = true;
    public LocalDateTime createdAt = LocalDateTime.now();
    public User() {}
    public User(String fullName, String email, String password, Role role) {
        this.fullName = fullName; this.email = email; this.password = password; this.role = role;
    }
}
