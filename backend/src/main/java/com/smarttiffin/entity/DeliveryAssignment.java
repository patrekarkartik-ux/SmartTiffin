package com.smarttiffin.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_assignments")
public class DeliveryAssignment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @OneToOne(optional = false) @JoinColumn(name = "delivery_order_id", unique = true) public DeliveryOrder deliveryOrder;
    @ManyToOne(optional = false) @JoinColumn(name = "delivery_staff_user_id") public User deliveryStaff;
    public LocalDateTime assignedAt = LocalDateTime.now();
    public DeliveryAssignment() {}
    public DeliveryAssignment(DeliveryOrder deliveryOrder, User deliveryStaff) { this.deliveryOrder = deliveryOrder; this.deliveryStaff = deliveryStaff; }
}
