package com.smarttiffin.repository;
import com.smarttiffin.entity.WeeklyMenu;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface WeeklyMenuRepository extends JpaRepository<WeeklyMenu, Long> { List<WeeklyMenu> findByActiveTrueOrderByWeekStartDateDesc(); }
