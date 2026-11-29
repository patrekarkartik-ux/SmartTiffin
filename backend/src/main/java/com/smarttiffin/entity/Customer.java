package com.smarttiffin.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "customers")
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @OneToOne(optional = false) @JoinColumn(name = "user_id", unique = true) public User user;
    @Column(length = 20) public String phone;
    public Customer() {}
    public Customer(User user, String phone) { this.user = user; this.phone = phone; }
}
