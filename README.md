# SmartTiffin — Tiffin Service Subscription Platform

**Project:** Project 5 — Kartik Patrekar  
**Stack:** React 18 + Vite, Java 21 + Spring Boot 3, MySQL 8, Spring Data JPA, Spring Security and JWT.

SmartTiffin is a local academic demonstration MVP with four roles: Customer, Admin, Kitchen Staff and Delivery Staff.

## Included functionality

- Customer registration/login with JWT authentication.
- Public meal-plan and weekly-menu browsing.
- Customer subscription creation, pause/resume, renewal reminders, delivery history and simulated payment.
- Admin summary dashboard, meal-plan creation, subscription/payment overview, daily delivery generation and delivery-staff assignment.
- Kitchen staff daily order list and prepared-status update.
- Delivery staff assigned-order list and delivery status updates.
- MySQL persistence, JPA entities/repositories, validation and centralized API error responses.
- API notes, Postman collection, diagrams and manual test cases in `docs/`.

The React dashboard changes according to the signed-in user's role.

## Requirements

- Java JDK 21
- Apache Maven 3.9+
- Node.js 20+ and npm
- MySQL Server 8+ (Workbench recommended)
- Internet connection for first frontend dependency installation

## 1. Create the database

Open MySQL Workbench, connect to your local server, open `database/schema.sql`, and execute it. This creates the `smarttiffin` database. Hibernate creates/updates the tables when the backend first starts.

## 2. Start the backend

Open PowerShell in the `backend` folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File .\run-backend.ps1
```

Enter your MySQL username (press Enter for `root`) and password when prompted. Password entry is hidden and is not saved in the project files.

The API runs at `http://localhost:8080`. Keep this terminal open. A successful startup ends with `Started SmartTiffinApplication`.

## 3. Start the frontend

Open a **second** PowerShell in the `frontend` folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File .\run-frontend.ps1
```

The script installs frontend dependencies and starts Vite. Open the URL printed by Vite, normally `http://localhost:5173`.

## Demo accounts

These local demo accounts are inserted automatically on the first backend startup:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@smarttiffin.com` | `Admin@123` |
| Customer | `customer@smarttiffin.com` | `Customer@123` |
| Kitchen Staff | `kitchen@smarttiffin.com` | `Kitchen@123` |
| Delivery Staff | `delivery@smarttiffin.com` | `Delivery@123` |

These are demonstration credentials only. Change/remove them and configure a strong JWT secret before any public deployment.

## Main end-to-end demo

1. Sign in as Customer, choose a meal plan and create a subscription with a delivery address.
2. In the Customer Dashboard, record a simulated payment.
3. Sign in as Admin and generate today's delivery list.
4. Sign in as Kitchen Staff and mark the order prepared.
5. Sign in as Admin and assign the prepared order to Delivery Staff.
6. Sign in as Delivery Staff and update the order to `OUT_FOR_DELIVERY`, then `COMPLETED`.
7. Sign in as Customer and view subscription, delivery and payment history.

## Quick API checks

After the backend starts, these public endpoints should return JSON:

- `http://localhost:8080/api/meal-plans`
- `http://localhost:8080/api/menus/weekly`

Swagger UI: `http://localhost:8080/swagger-ui/index.html`.

## Configuration and limitations

- Backend DB settings are in `backend/src/main/resources/application.properties`. The password is supplied through the `DB_PASSWORD` environment variable by the launcher; it is not hard-coded.
- Frontend API base URL defaults to `http://localhost:8080/api`. See `frontend/.env.example`.
- The payment endpoint creates a **demo payment record only**. It does not connect to UPI, a bank or a real payment gateway.
- The homepage kitchen cards are sample presentation data.
- The project is configured for local development, not production deployment.
- Run the manual tests in `docs/TEST_CASES.md` yourself and record actual results; do not mark tests passed without executing them.
