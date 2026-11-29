package com.smarttiffin.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smarttiffin.entity.MealSession;
import com.smarttiffin.entity.MenuItem;
import com.smarttiffin.entity.WeeklyMenu;
import com.smarttiffin.repository.MenuItemRepository;
import com.smarttiffin.repository.WeeklyMenuRepository;
import com.smarttiffin.util.ApiMapper;

@Service
public class MenuService {
    private final WeeklyMenuRepository menus; private final MenuItemRepository items;
    public MenuService(WeeklyMenuRepository menus, MenuItemRepository items) { this.menus = menus; this.items = items; }
    @Transactional(readOnly = true) public List<Map<String,Object>> weekly() {
        List<Map<String,Object>> out = new ArrayList<>();
        for (WeeklyMenu menu : menus.findByActiveTrueOrderByWeekStartDateDesc()) {
            Map<String,Object> m = new LinkedHashMap<>(); m.put("id", menu.id); m.put("title", menu.title);
            m.put("weekStartDate", menu.weekStartDate); m.put("items", items.findByWeeklyMenu_Id(menu.id).stream().map(ApiMapper::menuItem).toList()); out.add(m);
        }
        return out;
    }
    @Transactional public Map<String,Object> createWeekly(String title, LocalDate weekStart) {
        WeeklyMenu m = new WeeklyMenu(); m.title = title; m.weekStartDate = weekStart; m.active = true; menus.save(m);
        return Map.of("id", m.id, "title", m.title, "weekStartDate", m.weekStartDate, "items", List.of());
    }
    @Transactional
public Map<String,Object> updateWeekly(Long id, String title, LocalDate weekStart) {
    WeeklyMenu menu = menus.findById(id)
        .orElseThrow(() -> new NoSuchElementException("Weekly menu not found"));

    menu.title = title;
    menu.weekStartDate = weekStart;

    menus.save(menu);

    Map<String,Object> result = new LinkedHashMap<>();
    result.put("id", menu.id);
    result.put("title", menu.title);
    result.put("weekStartDate", menu.weekStartDate);
    result.put("items", items.findByWeeklyMenu_Id(menu.id)
        .stream().map(ApiMapper::menuItem).toList());

    return result;
}
@Transactional
public Map<String, Object> deleteWeekly(Long id) {
    WeeklyMenu menu = menus.findById(id)
        .orElseThrow(() -> new NoSuchElementException("Weekly menu not found"));

    menu.active = false;
    menus.save(menu);

    return Map.of(
        "message", "Weekly menu deactivated successfully",
        "id", menu.id
    );
}
    @Transactional public Map<String,Object> addItem(Long menuId, String day, MealSession session, String name, String description, boolean vegetarian, String imageUrl) {
        WeeklyMenu menu = menus.findById(menuId).orElseThrow(() -> new NoSuchElementException("Weekly menu not found"));
        MenuItem item = new MenuItem(); item.weeklyMenu = menu; item.dayOfWeek = day.toUpperCase(Locale.ROOT);
        item.session = session; item.name = name; item.description = description; item.vegetarian = vegetarian; item.imageUrl = imageUrl;
        return ApiMapper.menuItem(items.save(item));
    }
    @Transactional
public Map<String,Object> updateItem(
        Long itemId,
        String day,
        MealSession session,
        String name,
        String description,
        boolean vegetarian,
        String imageUrl) {

    MenuItem item = items.findById(itemId)
        .orElseThrow(() -> new NoSuchElementException("Menu item not found"));

    item.dayOfWeek = day.toUpperCase(Locale.ROOT);
    item.session = session;
    item.name = name;
    item.description = description;
    item.vegetarian = vegetarian;
    item.imageUrl = imageUrl;

    return ApiMapper.menuItem(items.save(item));
}

@Transactional
public Map<String,Object> deleteItem(Long itemId) {
    MenuItem item = items.findById(itemId)
        .orElseThrow(() -> new NoSuchElementException("Menu item not found"));

    items.delete(item);

    return Map.of(
        "message", "Menu item deleted successfully",
        "id", itemId
    );
}
}
