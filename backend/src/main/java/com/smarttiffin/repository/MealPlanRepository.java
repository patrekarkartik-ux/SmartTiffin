package com.smarttiffin.repository;
import com.smarttiffin.entity.MealPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MealPlanRepository extends JpaRepository<MealPlan, Long> { List<MealPlan> findByActiveTrueOrderByPriceAsc(); }
