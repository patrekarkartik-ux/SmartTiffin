SMARTTIFFIN — START HERE
========================

REQUIREMENTS
------------
1. Java JDK 21
2. Apache Maven 3.9+
3. Node.js 20+ (Node.js 22 is fine)
4. MySQL Server 8+
5. VS Code (recommended)

DATABASE
--------
1. Open MySQL Workbench and connect to your local MySQL server.
2. Run database/schema.sql.
   It creates the smarttiffin database.
3. Do NOT paste your database password into source files.
   The backend launcher asks for it privately each time.

START BACKEND
-------------
1. Open PowerShell.
2. Go to the backend folder:
   cd C:\SmartTiffin_Project\backend
   (Use the actual folder where you extracted this project.)
3. Run:
   powershell -ExecutionPolicy Bypass -File .\run-backend.ps1
4. Enter your MySQL username (press Enter for root) and password.
5. Wait for:
   Started SmartTiffinApplication
   Tomcat started on port 8080

Keep this PowerShell window open.

START FRONTEND
--------------
1. Open a SECOND PowerShell window.
2. Go to the frontend folder:
   cd C:\SmartTiffin_Project\frontend
3. Run:
   powershell -ExecutionPolicy Bypass -File .\run-frontend.ps1
4. Open the URL Vite prints, normally:
   http://localhost:5173

DEMO ACCOUNTS
-------------
The backend seeds these local demonstration accounts on first startup:

Admin:
  admin@smarttiffin.com
  Admin@123

Customer:
  customer@smarttiffin.com
  Customer@123

Kitchen staff:
  kitchen@smarttiffin.com
  Kitchen@123

Delivery staff:
  delivery@smarttiffin.com
  Delivery@123

Change these demo passwords before any public deployment. These accounts are
for a local academic demonstration only.

WHAT IS INCLUDED
----------------
- React + Vite frontend
- Spring Boot REST backend
- MySQL/JPA entities and repositories
- JWT login and role-based authorization
- Customer registration/login, plans, weekly menu, subscriptions,
  pause/resume, demo payment and delivery history
- Admin dashboard, meal plan creation, daily delivery generation,
  delivery assignment, subscription/payment overview
- Kitchen order list and prepared status
- Delivery staff assigned orders and delivery status updates

IMPORTANT LIMITS
----------------
- The payment endpoint is a DEMO simulation. It does not connect to a bank,
  UPI provider, payment gateway, or process real money.
- Kitchen cards shown on the homepage are sample presentation data.
- Database connectivity depends on the MySQL username/password on your PC.
- Do not deploy the included demo JWT secret or demo accounts to production.

QUICK API CHECK
---------------
After the backend starts, open:
  http://localhost:8080/api/meal-plans
  http://localhost:8080/api/menus/weekly

Both public endpoints should return JSON.
