# SmartTiffin Use Case Diagram

```mermaid
flowchart LR
  Customer([Customer])
  Admin([Admin])
  Kitchen([Kitchen Staff])
  Delivery([Delivery Staff])
  subgraph SmartTiffin[SmartTiffin Platform]
    UC1[Register / Login]
    UC2[Browse Plans & Weekly Menu]
    UC3[Start / Pause / Resume Subscription]
    UC4[Manage Address & Preferences]
    UC5[View Delivery & Payment History]
    UC6[Manage Meal Plans & Menu Pricing]
    UC7[View Active Subscriptions]
    UC8[Generate Daily Delivery List]
    UC9[Assign Delivery Staff]
    UC10[Manage Payment Records]
    UC11[Prepare Meals]
    UC12[View Delivery Assignments]
    UC13[Update Delivery Status]
  end
  Customer --> UC1
  Customer --> UC2
  Customer --> UC3
  Customer --> UC4
  Customer --> UC5
  Admin --> UC1
  Admin --> UC6
  Admin --> UC7
  Admin --> UC8
  Admin --> UC9
  Admin --> UC10
  Kitchen --> UC1
  Kitchen --> UC11
  Delivery --> UC1
  Delivery --> UC12
  Delivery --> UC13
```
