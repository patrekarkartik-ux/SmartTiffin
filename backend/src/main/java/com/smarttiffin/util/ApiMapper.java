
package com.smarttiffin.util;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

import com.smarttiffin.entity.Address;
import com.smarttiffin.entity.DeliveryAssignment;
import com.smarttiffin.entity.DeliveryOrder;
import com.smarttiffin.entity.MealPlan;
import com.smarttiffin.entity.MenuItem;
import com.smarttiffin.entity.Payment;
import com.smarttiffin.entity.Subscription;
import com.smarttiffin.entity.User;

public final class ApiMapper {

    private ApiMapper() {}

    public static Map<String, Object> user(User u) {
        return Map.of(
                "id", u.id,
                "fullName", u.fullName,
                "email", u.email,
                "role", u.role.name()
        );
    }

    public static Map<String, Object> mealPlan(MealPlan p) {
        return Map.of(
                "id", p.id,
                "name", p.name,
                "description", Objects.toString(p.description, ""),
                "duration", p.duration.name(),
                "price", p.price,
                "active", p.active
        );
    }

    public static Map<String, Object> subscription(Subscription s) {

        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", s.id);
        m.put("customerName", s.customer.fullName);
        m.put("customerEmail", s.customer.email);

        // Meal plan information
        m.put("mealPlan", mealPlan(s.mealPlan));
        m.put("mealPlanName", s.mealPlan.name);
        m.put("planName", s.mealPlan.name);
        m.put("price", s.mealPlan.price);

        m.put("mealSession", s.mealSession.name());
        m.put("duration", s.duration.name());

        m.put("startDate", s.startDate);
        m.put("endDate", s.endDate);

        m.put("preferences", Objects.toString(s.preferences, ""));
        m.put("status", s.status.name());

        m.put("address", address(s.address));

        return m;
    }

    public static Map<String, Object> address(Address a) {

        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", a.id);
        m.put("fullAddress", a.fullAddress);
        m.put("city", a.city);
        m.put("state", Objects.toString(a.state, ""));
        m.put("pincode", a.pincode);
        m.put("landmark", Objects.toString(a.landmark, ""));

        return m;
    }

    public static Map<String, Object> delivery(
            DeliveryOrder d,
            DeliveryAssignment assignment) {

        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", d.id);

        // Delivery date
        m.put("orderDate", d.orderDate);
        m.put("deliveryDate", d.orderDate);

        m.put("mealSession", d.mealSession.name());
        m.put("status", d.status.name());

        m.put("customerName", d.subscription.customer.fullName);
        m.put("customerEmail", d.subscription.customer.email);

        m.put("mealPlan", d.subscription.mealPlan.name);
        m.put("mealPlanName", d.subscription.mealPlan.name);

        // Address information
        m.put("address", address(d.address));
        m.put("fullAddress", d.address.fullAddress);
        m.put("city", d.address.city);
        m.put("pincode", d.address.pincode);

        m.put(
                "preferences",
                Objects.toString(d.subscription.preferences, "")
        );

        if (assignment != null) {
            m.put("deliveryStaffId", assignment.deliveryStaff.id);
            m.put("deliveryStaffName", assignment.deliveryStaff.fullName);
        } else {
            m.put("deliveryStaffId", null);
            m.put("deliveryStaffName", null);
        }

        return m;
    }

    public static Map<String, Object> payment(Payment p) {

        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", p.id);
        m.put("amount", p.amount);
        m.put("method", p.method);
        m.put("status", p.status.name());

        m.put("reference", p.reference);
        m.put("paidAt", p.paidAt);

        m.put(
                "subscriptionId",
                p.subscription != null ? p.subscription.id : null
        );

        return m;
    }

    public static Map<String, Object> menuItem(MenuItem i) {

        return Map.of(
                "id", i.id,
                "weeklyMenuId", i.weeklyMenu.id,
                "dayOfWeek", i.dayOfWeek,
                "session", i.session.name(),
                "name", i.name,
                "description", Objects.toString(i.description, ""),
                "vegetarian", i.vegetarian,
                "imageUrl", Objects.toString(i.imageUrl, "")
        );
    }
}
