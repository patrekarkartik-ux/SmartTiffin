# SmartTiffin database design

Spring Data JPA creates and updates the tables in the `smarttiffin` database on backend startup (`ddl-auto=update`). The root `database/schema.sql` creates the database.

## Main relationships

- `users` 1 — 0/1 `customers`: customer profile belongs to a user.
- `users` 1 — many `addresses`: a customer may store delivery addresses.
- `users` 1 — many `subscriptions`: customer owns subscriptions.
- `meal_plans` 1 — many `subscriptions`: a plan can be selected by many customers.
- `weekly_menus` 1 — many `menu_items`: each weekly menu contains day/session items.
- `subscriptions` 1 — many `delivery_orders`: daily delivery records belong to a subscription.
- `addresses` 1 — many `delivery_orders`: an order is delivered to an address.
- `delivery_orders` 1 — 0/1 `delivery_assignments`: a generated delivery may be assigned to one delivery staff member.
- `users` 1 — many `delivery_assignments`: one delivery staff member can receive many assignments.
- `users` 1 — many `payments`; `subscriptions` 1 — many `payments`.

## Tables

`users`, `customers`, `meal_plans`, `weekly_menus`, `menu_items`, `addresses`, `subscriptions`, `delivery_orders`, `delivery_assignments`, `payments`.
