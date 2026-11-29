# SmartTiffin — Project Overview

## Assigned project
Project 5: Tiffin Service Subscription Platform — Assigned to Kartik Patrekar.

## Objective
Build a subscription-based food delivery platform for customers who require daily lunch or dinner services.

## Roles and responsibilities

| Role | Main responsibilities |
|---|---|
| Customer | Browse meal plans and weekly menus; select lunch/dinner; choose daily/weekly/monthly plan; set address/preferences; start, pause, resume subscriptions; view delivery and payment history. |
| Admin | Manage meal plans, menus and pricing; view active subscriptions; generate daily delivery lists; assign delivery staff; manage payments. |
| Kitchen Staff | View meals awaiting preparation and mark them prepared. |
| Delivery Staff | View assigned daily deliveries and addresses; mark deliveries completed or failed. |

## Main workflow

1. Admin creates meal plans and publishes a weekly menu.
2. Customer registers and selects a subscription plan.
3. Customer sets delivery preferences and activates the subscription.
4. System generates daily delivery orders.
5. Kitchen staff prepares meals.
6. Admin assigns delivery staff.
7. Delivery staff updates delivery status.
8. Customer views delivery history.
9. The customer dashboard shows in-app renewal reminders for active subscriptions ending within the next three days; no email or SMS is sent.

## Suggested database tables from the handbook

`users`, `customers`, `meal_plans`, `menu_items`, `weekly_menus`, `subscriptions`, `delivery_orders`, `delivery_assignments`, `addresses`, `payments`.

## Architecture

- React frontend: UI and API calls.
- Spring Boot controllers: HTTP routing and request handling.
- Spring services: subscription, preparation, assignment and payment business rules.
- Spring Data JPA repositories: MySQL persistence.
- Spring Security + JWT: authentication and role-based access.
