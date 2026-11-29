package com.smarttiffin.service;

import com.smarttiffin.entity.*;
import com.smarttiffin.repository.MealPlanRepository;
import com.smarttiffin.util.ApiMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
public class MealPlanService {
    private final MealPlanRepository plans;
    public MealPlanService(MealPlanRepository plans) { this.plans = plans; }
    public List<Map<String,Object>> list(boolean all) {
        List<MealPlan> result = all ? plans.findAll() : plans.findByActiveTrueOrderByPriceAsc();
        return result.stream().map(ApiMapper::mealPlan).toList();
    }
    @Transactional public Map<String,Object> create(String name, String description, PlanDuration duration, BigDecimal price) {
        if (price == null || price.signum() <= 0) throw new IllegalArgumentException("Price must be greater than zero");
        MealPlan p = new MealPlan(); p.name = name; p.description = description; p.duration = duration; p.price = price; p.active = true;
        return ApiMapper.mealPlan(plans.save(p));
    }
    @Transactional public Map<String,Object> update(Long id, String name, String description, PlanDuration duration, BigDecimal price, boolean active) {
        MealPlan p = plans.findById(id).orElseThrow(() -> new NoSuchElementException("Meal plan not found"));
        if (price == null || price.signum() <= 0) throw new IllegalArgumentException("Price must be greater than zero");
        p.name = name; p.description = description; p.duration = duration; p.price = price; p.active = active;
        return ApiMapper.mealPlan(plans.save(p));
    }
    @Transactional public void delete(Long id) {
        MealPlan p = plans.findById(id).orElseThrow(() -> new NoSuchElementException("Meal plan not found"));
        p.active = false; plans.save(p);
    }
}
