# SmartTiffin REST API Endpoints

Base URL: `http://localhost:8080/api`

## Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a CUSTOMER account |
| POST | `/auth/login` | Public | Login and return JWT |

## Meal plans and weekly menus

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/meal-plans` | Public | Browse active meal plans |
| GET | `/meal-plans/manage` | ADMIN | View all meal plans |
| POST | `/meal-plans` | ADMIN | Create a meal plan |
| PUT | `/meal-plans/{id}` | ADMIN | Update a meal plan |
| DELETE | `/meal-plans/{id}` | ADMIN | Deactivate a meal plan |
| GET | `/menus/weekly` | Public | Browse active weekly menus and items |
| POST | `/menus/weekly` | ADMIN | Create a weekly menu |
| POST | `/menus/weekly/{id}/items` | ADMIN | Add an item to a weekly menu |

## Subscriptions

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/subscriptions` | CUSTOMER | Start a subscription |
| GET | `/subscriptions/my` | CUSTOMER | View own subscriptions |
| GET | `/subscriptions/renewal-reminders/my` | CUSTOMER | View in-app renewal reminders for plans ending within three days |
| GET | `/subscriptions` | ADMIN | View all subscriptions |
| PUT | `/subscriptions/{id}/pause` | CUSTOMER | Pause own subscription |
| PUT | `/subscriptions/{id}/resume` | CUSTOMER | Resume own subscription |

## Kitchen, delivery and admin

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/admin/deliveries/generate` | ADMIN | Generate orders for a date (defaults to today) |
| GET | `/kitchen/deliveries/today` | ADMIN / KITCHEN_STAFF | View today's kitchen preparation list |
| PUT | `/kitchen/deliveries/{id}/prepared` | ADMIN / KITCHEN_STAFF | Mark meal prepared |
| GET | `/deliveries/my` | CUSTOMER | View own delivery history |
| GET | `/deliveries/today` | ADMIN / DELIVERY_STAFF | View today's delivery orders (staff sees own assignments) |
| PUT | `/deliveries/{id}/assign` | ADMIN | Assign an order to delivery staff |
| PUT | `/deliveries/{id}/status` | DELIVERY_STAFF | Set OUT_FOR_DELIVERY, COMPLETED or FAILED |
| GET | `/admin/delivery-staff` | ADMIN | List delivery staff accounts |
| GET | `/admin/dashboard` | ADMIN | Dashboard statistics |

## Payments

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/payments/simulate` | CUSTOMER | Record a simulated payment for own subscription |
| GET | `/payments/my` | CUSTOMER | View own payment history |
| GET | `/payments` | ADMIN | View payment records |

Protected requests must include `Authorization: Bearer <token>`.
