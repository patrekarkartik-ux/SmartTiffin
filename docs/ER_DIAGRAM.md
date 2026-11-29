# SmartTiffin ER Diagram

```mermaid
erDiagram
  USERS ||--o| CUSTOMERS : profile
  USERS ||--o{ ADDRESSES : owns
  USERS ||--o{ SUBSCRIPTIONS : starts
  MEAL_PLANS ||--o{ SUBSCRIPTIONS : selected_for
  ADDRESSES ||--o{ SUBSCRIPTIONS : used_by
  WEEKLY_MENUS ||--o{ MENU_ITEMS : contains
  SUBSCRIPTIONS ||--o{ DELIVERY_ORDERS : generates
  ADDRESSES ||--o{ DELIVERY_ORDERS : delivered_to
  DELIVERY_ORDERS ||--o| DELIVERY_ASSIGNMENTS : receives
  USERS ||--o{ DELIVERY_ASSIGNMENTS : handles
  USERS ||--o{ PAYMENTS : makes
  SUBSCRIPTIONS ||--o{ PAYMENTS : paid_for
```

Detailed table and relationship notes are in `DATABASE_DESIGN.md`.
