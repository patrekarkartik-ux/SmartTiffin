# SmartTiffin — Manual Test Cases

Execute these tests locally and fill in the **Actual result** and **Status** columns. Do not mark a test as passed until you have run it.

| # | Test | Expected result | Actual result | Status |
|---:|---|---|---|---|
| 1 | Register with valid customer details | Account is created and customer receives a JWT | | Not Run |
| 2 | Register with an already registered email | Duplicate email is rejected | | Not Run |
| 3 | Login with valid customer credentials | JWT and customer role are returned | | Not Run |
| 4 | Login with an invalid password | Access is denied | | Not Run |
| 5 | Browse meal plans without login | Active meal plans are returned | | Not Run |
| 6 | Create meal plan as admin | Meal plan is stored | | Not Run |
| 7 | Create meal plan as customer | Request is denied | | Not Run |
| 8 | Subscribe with valid address and plan | Active subscription is created | | Not Run |
| 9 | Subscribe with invalid plan ID | Clear not-found error is returned | | Not Run |
| 10 | Pause own active subscription | Subscription status becomes PAUSED | | Not Run |
| 11 | Resume own paused subscription | Subscription status becomes ACTIVE | | Not Run |
| 12 | Generate daily delivery list | One delivery order is created for each eligible active subscription | | Not Run |
| 13 | Generate the same date a second time | Duplicate delivery orders are not created | | Not Run |
| 14 | Kitchen staff marks an order prepared | Order status becomes PREPARED | | Not Run |
| 15 | Admin assigns prepared order to delivery staff | Delivery assignment is saved and status becomes ASSIGNED | | Not Run |
| 16 | Delivery staff views today's list | Only that staff member's assigned orders are shown | | Not Run |
| 17 | Assigned delivery staff marks order completed | Status becomes COMPLETED | | Not Run |
| 18 | Another delivery staff member updates the order | Access is denied | | Not Run |
| 19 | Customer records demo payment for own subscription | Simulated payment record is saved | | Not Run |
| 20 | Customer tries to pay for another customer's subscription | Access is denied | | Not Run |
