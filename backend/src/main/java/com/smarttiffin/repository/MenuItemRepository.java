package com.smarttiffin.repository;
import com.smarttiffin.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> { List<MenuItem> findByWeeklyMenu_Id(Long id); }
