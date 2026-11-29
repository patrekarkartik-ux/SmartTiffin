package com.smarttiffin.config;

import com.smarttiffin.entity.*;
import com.smarttiffin.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;
import java.time.LocalDate;

@Configuration
public class DataInitializer {
    @Bean CommandLineRunner seedData(UserRepository users, CustomerRepository customers, MealPlanRepository plans,
            WeeklyMenuRepository menus, MenuItemRepository items, PasswordEncoder encoder) {
        return args -> {
            createUser(users, customers, encoder, "SmartTiffin Admin", "admin@smarttiffin.com", "Admin@123", Role.ADMIN, null);
            createUser(users, customers, encoder, "Demo Customer", "customer@smarttiffin.com", "Customer@123", Role.CUSTOMER, "9876543210");
            createUser(users, customers, encoder, "Kitchen Staff", "kitchen@smarttiffin.com", "Kitchen@123", Role.KITCHEN_STAFF, null);
            createUser(users, customers, encoder, "Delivery Staff", "delivery@smarttiffin.com", "Delivery@123", Role.DELIVERY_STAFF, null);
            if (plans.count() == 0) {
                addPlan(plans, "Daily Lunch", "Fresh home-style lunch delivered daily.", PlanDuration.DAILY, "100.00");
                addPlan(plans, "Weekly Lunch", "Six lunch deliveries for a week.", PlanDuration.WEEKLY, "600.00");
                addPlan(plans, "Monthly Lunch", "Regular lunch subscription for 30 days.", PlanDuration.MONTHLY, "2400.00");
                addPlan(plans, "Daily Dinner", "Fresh home-style dinner delivered daily.", PlanDuration.DAILY, "110.00");
                addPlan(plans, "Monthly Dinner", "Regular dinner subscription for 30 days.", PlanDuration.MONTHLY, "2600.00");
            }
            if (menus.count() == 0) {
                WeeklyMenu menu = new WeeklyMenu(); menu.title = "Sample Weekly Menu"; menu.weekStartDate = LocalDate.now().with(java.time.DayOfWeek.MONDAY); menu.active = true; menus.save(menu);
                addMenuItem(items, menu, "MONDAY", MealSession.LUNCH, "Dal, Rice, Chapati and Seasonal Sabzi", true);
                addMenuItem(items, menu, "MONDAY", MealSession.DINNER, "Paneer Curry, Chapati and Salad", true);
                addMenuItem(items, menu, "TUESDAY", MealSession.LUNCH, "Chole, Jeera Rice and Chapati", true);
                addMenuItem(items, menu, "TUESDAY", MealSession.DINNER, "Vegetable Pulao, Raita and Salad", true);
                addMenuItem(items, menu, "WEDNESDAY", MealSession.LUNCH, "Mix Veg, Dal, Rice and Chapati", true);
                addMenuItem(items, menu, "THURSDAY", MealSession.LUNCH, "Rajma Rice and Salad", true);
                addMenuItem(items, menu, "FRIDAY", MealSession.LUNCH, "Kadhi, Rice, Chapati and Sabzi", true);
                addMenuItem(items, menu, "SATURDAY", MealSession.LUNCH, "Pav Bhaji and Salad", true);
                addMenuItem(items, menu, "SUNDAY", MealSession.LUNCH, "Special Veg Thali", true);
            }
        };
    }
    private void createUser(UserRepository users, CustomerRepository customers, PasswordEncoder encoder,
            String name, String email, String password, Role role, String phone) {
        if (users.findByEmail(email).isPresent()) return;
        User u = users.save(new User(name, email, encoder.encode(password), role));
        if (role == Role.CUSTOMER) customers.save(new Customer(u, phone));
    }
    private void addPlan(MealPlanRepository plans, String name, String desc, PlanDuration duration, String price) {
        MealPlan p = new MealPlan(); p.name=name; p.description=desc; p.duration=duration; p.price=new BigDecimal(price); p.active=true; plans.save(p);
    }
    private void addMenuItem(MenuItemRepository items, WeeklyMenu menu, String day, MealSession session, String name, boolean veg) {
        MenuItem i = new MenuItem(); i.weeklyMenu=menu; i.dayOfWeek=day; i.session=session; i.name=name; i.vegetarian=veg; items.save(i);
    }
}
