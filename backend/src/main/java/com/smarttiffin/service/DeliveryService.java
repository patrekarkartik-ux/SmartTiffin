package com.smarttiffin.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smarttiffin.entity.DeliveryAssignment;
import com.smarttiffin.entity.DeliveryOrder;
import com.smarttiffin.entity.DeliveryStatus;
import com.smarttiffin.entity.Role;
import com.smarttiffin.entity.Subscription;
import com.smarttiffin.entity.SubscriptionStatus;
import com.smarttiffin.entity.User;
import com.smarttiffin.repository.DeliveryAssignmentRepository;
import com.smarttiffin.repository.DeliveryOrderRepository;
import com.smarttiffin.repository.SubscriptionRepository;
import com.smarttiffin.repository.UserRepository;
import com.smarttiffin.util.ApiMapper;

@Service
public class DeliveryService {
    private final SubscriptionRepository subscriptions; private final DeliveryOrderRepository orders;
    private final DeliveryAssignmentRepository assignments; private final UserRepository users;
    public DeliveryService(SubscriptionRepository subscriptions, DeliveryOrderRepository orders,
            DeliveryAssignmentRepository assignments, UserRepository users) {
        this.subscriptions = subscriptions; this.orders = orders; this.assignments = assignments; this.users = users;
    }
    @Transactional public Map<String,Object> generate(LocalDate date) {
        int created = 0; int skipped = 0;
        for (Subscription s : subscriptions.findByStatus(SubscriptionStatus.ACTIVE)) {
            if (date.isBefore(s.startDate) || date.isAfter(s.endDate)) { skipped++; continue; }
            if (orders.existsBySubscription_IdAndOrderDate(s.id, date)) { skipped++; continue; }
            DeliveryOrder order = new DeliveryOrder(); order.subscription = s; order.orderDate = date;
            order.mealSession = s.mealSession; order.address = s.address; order.status = DeliveryStatus.PENDING;
            orders.save(order); created++;
        }
        return Map.of("date", date, "created", created, "skipped", skipped, "message", "Daily delivery list generated");
    }
    @Transactional(readOnly = true) public List<Map<String,Object>> customerHistory(String email) {
        User customer = users.findByEmail(email).orElseThrow(() -> new NoSuchElementException("Customer not found"));
        return orders.findBySubscription_Customer_IdOrderByOrderDateDesc(customer.id).stream()
                .map(o -> ApiMapper.delivery(o, assignments.findByDeliveryOrder_Id(o.id).orElse(null))).toList();
    }
    @Transactional(readOnly = true) public List<Map<String,Object>> kitchenToday() {
        return orders.findByOrderDateOrderByIdAsc(LocalDate.now()).stream()
                .filter(o -> o.status == DeliveryStatus.PENDING || o.status == DeliveryStatus.PREPARING)
                .map(o -> ApiMapper.delivery(o, assignments.findByDeliveryOrder_Id(o.id).orElse(null))).toList();
    }
    @Transactional public Map<String,Object> markPrepared(Long id) {
        DeliveryOrder o = orders.findById(id).orElseThrow(() -> new NoSuchElementException("Delivery order not found"));
        if (o.status == DeliveryStatus.COMPLETED || o.status == DeliveryStatus.FAILED) throw new IllegalArgumentException("This delivery is already closed");
        o.status = DeliveryStatus.PREPARED; return ApiMapper.delivery(orders.save(o), assignments.findByDeliveryOrder_Id(id).orElse(null));
    }
    @Transactional public Map<String,Object> assign(Long id, Long staffId) {
        DeliveryOrder o = orders.findById(id).orElseThrow(() -> new NoSuchElementException("Delivery order not found"));
        User staff = users.findById(staffId).orElseThrow(() -> new NoSuchElementException("Delivery staff not found"));
        if (staff.role != Role.DELIVERY_STAFF) throw new IllegalArgumentException("Selected user is not delivery staff");
        if (o.status != DeliveryStatus.PREPARED && o.status != DeliveryStatus.ASSIGNED) throw new IllegalArgumentException("Kitchen must mark the meal prepared before assignment");
        DeliveryAssignment a = assignments.findByDeliveryOrder_Id(id).orElseGet(DeliveryAssignment::new);
        a.deliveryOrder = o; a.deliveryStaff = staff; assignments.save(a); o.status = DeliveryStatus.ASSIGNED; orders.save(o);
        return ApiMapper.delivery(o, a);
    }
    @Transactional(readOnly = true) public List<Map<String,Object>> todayForStaff(String email, boolean admin) {
        LocalDate date = LocalDate.now();
        if (admin) return orders.findByOrderDateOrderByIdAsc(date).stream().map(o -> ApiMapper.delivery(o, assignments.findByDeliveryOrder_Id(o.id).orElse(null))).toList();
        User staff = users.findByEmail(email).orElseThrow(() -> new NoSuchElementException("Staff user not found"));
        return assignments.findByDeliveryStaff_IdAndDeliveryOrder_OrderDate(staff.id, date).stream()
                .map(a -> ApiMapper.delivery(a.deliveryOrder, a)).toList();
    }
    @Transactional
public Map<String,Object> updateDeliveryStatus(
        Long id, String email, DeliveryStatus status) {

    if (status == null) {
        throw new IllegalArgumentException("Delivery status is required");
    }

    DeliveryOrder o = orders.findById(id)
            .orElseThrow(() ->
                    new NoSuchElementException("Delivery order not found"));

    DeliveryAssignment a = assignments.findByDeliveryOrder_Id(id)
            .orElseThrow(() ->
                    new IllegalArgumentException("This order has not been assigned yet"));

    if (!a.deliveryStaff.email.equalsIgnoreCase(email)) {
        throw new SecurityException(
                "This delivery is assigned to another staff member");
    }

    // Prevent changes to completed or failed deliveries
    if (o.status == DeliveryStatus.COMPLETED ||
            o.status == DeliveryStatus.FAILED) {
        throw new IllegalArgumentException(
                "This delivery is already closed");
    }

    // ASSIGNED -> OUT_FOR_DELIVERY only
    if (o.status == DeliveryStatus.ASSIGNED) {
        if (status != DeliveryStatus.OUT_FOR_DELIVERY) {
            throw new IllegalArgumentException(
                    "First mark the order as OUT_FOR_DELIVERY");
        }
    }

    // OUT_FOR_DELIVERY -> COMPLETED or FAILED only
    else if (o.status == DeliveryStatus.OUT_FOR_DELIVERY) {
        if (status != DeliveryStatus.COMPLETED &&
                status != DeliveryStatus.FAILED) {
            throw new IllegalArgumentException(
                    "Allowed next status: COMPLETED or FAILED");
        }
    }

    else {
        throw new IllegalArgumentException(
                "Order must be assigned before delivery");
    }

    o.status = status;

    return ApiMapper.delivery(orders.save(o), a);
}
    public long todayCount() { return orders.countByOrderDate(LocalDate.now()); }
}
