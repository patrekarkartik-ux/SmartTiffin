package com.smarttiffin.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "addresses")
public class Address {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "customer_user_id") public User customer;
    @Column(length = 60) public String label;
    @Column(nullable = false, length = 500) public String fullAddress;
    @Column(nullable = false, length = 80) public String city;
    @Column(length = 80) public String state;
    @Column(nullable = false, length = 12) public String pincode;
    @Column(length = 200) public String landmark;
    @Column(nullable = false) public boolean defaultAddress = true;
    public Address() {}
}
