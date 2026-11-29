
import React, { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "./api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=800";

const SAMPLE_FOOD_IMAGES = [
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800",
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800"
];

const panelStyle = {
  background: "#fff",
  border: "1px solid #e7eadf",
  borderRadius: 14,
  padding: 18,
  marginBottom: 16
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: 11,
  margin: "7px 0",
  border: "1px solid #dfe4d8",
  borderRadius: 8
};

const buttonStyle = {
  background: "#476b3b",
  color: "#fff",
  border: 0,
  borderRadius: 8,
  padding: "10px 15px",
  margin: "6px 5px 6px 0",
  cursor: "pointer"
};

const secondaryButton = {
  ...buttonStyle,
  background: "#68745f"
};

function handleImageError(event) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = FALLBACK_IMAGE;
}

function getFoodImage(item, index) {
  return (
    item.imageUrl ||
    SAMPLE_FOOD_IMAGES[index % SAMPLE_FOOD_IMAGES.length]
  );
}

function getTodayDate() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function Dashboard({ user, notify = () => {} }) {
  const role = user?.role;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [renewalReminders, setRenewalReminders] = useState([]);
  const [mealPlans, setMealPlans] = useState([]);
  const [weeklyMenus, setWeeklyMenus] = useState([]);
  const [staff, setStaff] = useState([]);
  const [stats, setStats] = useState(null);

  const [weeklyMenuForm, setWeeklyMenuForm] = useState({
    title: "",
    weekStartDate: getTodayDate()
  });

  const [selectedWeeklyMenuId, setSelectedWeeklyMenuId] = useState("");
  const [editingWeeklyMenuId, setEditingWeeklyMenuId] = useState(null);

  const [menuItemForm, setMenuItemForm] = useState({
    dayOfWeek: "MONDAY",
    session: "LUNCH",
    name: "",
    description: "",
    vegetarian: true,
    imageUrl: ""
  });

  const [planForm, setPlanForm] = useState({
    name: "",
    description: "",
    duration: "DAILY",
    price: "",
    active: true
  });

  const [editingPlanId, setEditingPlanId] = useState(null);
  const [weeklyMenusLoading, setWeeklyMenusLoading] = useState(false);
  const [weeklyMenusError, setWeeklyMenusError] = useState("");
  const [menuItemLoading, setMenuItemLoading] = useState(false);
  const [editingMenuItemId, setEditingMenuItemId] = useState(null);

  const [assignments, setAssignments] = useState({});

  const selectedWeeklyMenu = weeklyMenus.find(
    menu => String(menu.id) === String(selectedWeeklyMenuId)
  );

  // LOAD DASHBOARD DATA
  const load = useCallback(async () => {
    if (!role) return;

    setLoading(true);
    setError("");

    try {
           if (role === "CUSTOMER") {
        const results = await Promise.allSettled([
          api.get("/subscriptions/my"),
          api.get("/payments/my"),
          api.get("/deliveries/my"),
          api.get("/subscriptions/renewal-reminders/my")
        ]);

        setSubscriptions(
          results[0].status === "fulfilled"
            ? results[0].value.data || []
            : []
        );

        setPayments(
          results[1].status === "fulfilled"
            ? results[1].value.data || []
            : []
        );

        setDeliveries(
          results[2].status === "fulfilled"
            ? results[2].value.data || []
            : []
        );

        setRenewalReminders(
          results[3].status === "fulfilled"
            ? results[3].value.data || []
            : []
        );
      }

      if (role === "ADMIN") {
        const results = await Promise.allSettled([
          api.get("/admin/dashboard"),
          api.get("/meal-plans/manage"),
          api.get("/menus/weekly"),
          api.get("/subscriptions"),
          api.get("/deliveries/today"),
          api.get("/admin/delivery-staff"),
          api.get("/payments")
        ]);


        if (results[0].status === "fulfilled") {
          setStats(results[0].value.data);
        }

        setMealPlans(
          results[1].status === "fulfilled"
            ? results[1].value.data || []
            : []
        );

        const menus =
          results[2].status === "fulfilled"
            ? results[2].value.data || []
            : [];
                    console.log("WEEKLY MENUS DATA:", menus);

        setWeeklyMenus(Array.isArray(menus) ? menus : []);

        setSubscriptions(
          results[3].status === "fulfilled"
            ? results[3].value.data || []
            : []
        );

        setDeliveries(
          results[4].status === "fulfilled"
            ? results[4].value.data || []
            : []
        );

        setStaff(
          results[5].status === "fulfilled"
            ? results[5].value.data || []
            : []
        );

        setPayments(
          results[6].status === "fulfilled"
            ? results[6].value.data || []
            : []
        );

        if (
          !selectedWeeklyMenuId &&
          Array.isArray(menus) &&
          menus.length > 0
        ) {
          setSelectedWeeklyMenuId(String(menus[0].id));
        }
      }

      if (role === "KITCHEN_STAFF") {
        const response = await api.get("/kitchen/deliveries/today");
        setDeliveries(response.data || []);
      }

      if (role === "DELIVERY_STAFF") {
        const response = await api.get("/deliveries/today");
        setDeliveries(response.data || []);
      }
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [role, selectedWeeklyMenuId]);

  useEffect(() => {
    load();
  }, [load]);

  // REFRESH WEEKLY MENUS
  async function refreshWeeklyMenus() {
    setWeeklyMenusLoading(true);
    setWeeklyMenusError("");

    try {
      const response = await api.get("/menus/weekly");

      const menus = Array.isArray(response.data)
        ? response.data
        : [];

      setWeeklyMenus(menus);

      if (menus.length > 0) {
        const exists = menus.some(
          menu => String(menu.id) === String(selectedWeeklyMenuId)
        );

        if (!exists) {
          setSelectedWeeklyMenuId(String(menus[0].id));
        }
      } else {
        setSelectedWeeklyMenuId("");
      }
    } catch (e) {
      setWeeklyMenusError(getErrorMessage(e));
    } finally {
      setWeeklyMenusLoading(false);
    }
  }

  // CREATE WEEKLY MENU
  async function createWeeklyMenu(event) {
    event.preventDefault();

    try {
      setWeeklyMenusLoading(true);

      const response = await api.post("/menus/weekly", {
        title: weeklyMenuForm.title.trim(),
        weekStartDate: weeklyMenuForm.weekStartDate
      });

      setWeeklyMenuForm({
        title: "",
        weekStartDate: getTodayDate()
      });

      await refreshWeeklyMenus();

      if (response.data?.id) {
        setSelectedWeeklyMenuId(String(response.data.id));
      }

      notify("Weekly menu created successfully.");
    } catch (e) {
      notify(getErrorMessage(e));
    } finally {
      setWeeklyMenusLoading(false);
    }
  }
  function editWeeklyMenu(menu) {
  setEditingWeeklyMenuId(menu.id);

  setWeeklyMenuForm({
    title: menu.title || "",
    weekStartDate: menu.weekStartDate || getTodayDate()
  });

  notify("Edit the weekly menu details and save.");
}

async function updateWeeklyMenu(event) {
  event.preventDefault();

  try {
    setWeeklyMenusLoading(true);

    await api.put(`/menus/weekly/${editingWeeklyMenuId}`, {
      title: weeklyMenuForm.title.trim(),
      weekStartDate: weeklyMenuForm.weekStartDate
    });

    setEditingWeeklyMenuId(null);

    setWeeklyMenuForm({
      title: "",
      weekStartDate: getTodayDate()
    });

    await refreshWeeklyMenus();

    notify("Weekly menu updated successfully.");
  } catch (e) {
    notify(getErrorMessage(e));
  } finally {
    setWeeklyMenusLoading(false);
  }
}

async function deleteSelectedWeeklyMenu() {
  if (!selectedWeeklyMenuId) {
    notify("Please select a weekly menu.");
    return;
  }

  const confirmDelete = window.confirm(
    "Are you sure you want to delete this weekly menu?"
  );

  if (!confirmDelete) return;

  try {
    setWeeklyMenusLoading(true);

    await api.delete(`/menus/weekly/${selectedWeeklyMenuId}`);

    notify("Weekly menu deleted successfully.");

    setSelectedWeeklyMenuId("");
    setEditingWeeklyMenuId(null);

    setWeeklyMenuForm({
      title: "",
      weekStartDate: getTodayDate()
    });

    await refreshWeeklyMenus();
  } catch (e) {
    notify(getErrorMessage(e));
  } finally {
    setWeeklyMenusLoading(false);
  }
}

  // ADD FOOD ITEM
  async function addMenuItem(event) {
    event.preventDefault();

    if (!selectedWeeklyMenuId) {
      notify("Please select a weekly menu.");
      return;
    }

    setMenuItemLoading(true);

    try {
      await api.post(
        `/menus/weekly/${selectedWeeklyMenuId}/items`,
        {
          ...menuItemForm,
          name: menuItemForm.name.trim(),
          description: menuItemForm.description.trim(),
          imageUrl: menuItemForm.imageUrl.trim()
        }
      );

      setMenuItemForm({
        dayOfWeek: "MONDAY",
        session: "LUNCH",
        name: "",
        description: "",
        vegetarian: true,
        imageUrl: ""
      });

      await refreshWeeklyMenus();

      notify("Food item added successfully.");
    } catch (e) {
      notify(getErrorMessage(e));
    } finally {
      setMenuItemLoading(false);
    }
  }
  function editMenuItem(item) {
    setEditingMenuItemId(item.id);
    setMenuItemForm({
      dayOfWeek: item.dayOfWeek || "MONDAY",
      session: item.session || "LUNCH",
      name: item.name || "",
      description: item.description || "",
      vegetarian: item.vegetarian ?? true,
      imageUrl: item.imageUrl || ""
    });

    notify("Edit the food item details and save.");
  }
async function saveMenuItem(event) {
  event.preventDefault();

  if (!selectedWeeklyMenuId) {
    notify("Please select a weekly menu.");
    return;
  }

  setMenuItemLoading(true);

  const payload = {
    ...menuItemForm,
    name: menuItemForm.name.trim(),
    description: menuItemForm.description.trim(),
    imageUrl: menuItemForm.imageUrl.trim()
  };

  try {
    if (editingMenuItemId) {
      await api.put(`/menus/items/${editingMenuItemId}`, payload);
      notify("Food item updated successfully.");
    } else {
      await api.post(
        `/menus/weekly/${selectedWeeklyMenuId}/items`,
        payload
      );
      notify("Food item added successfully.");
    }

    setEditingMenuItemId(null);

    setMenuItemForm({
      dayOfWeek: "MONDAY",
      session: "LUNCH",
      name: "",
      description: "",
      vegetarian: true,
      imageUrl: ""
    });

    await refreshWeeklyMenus();
  } catch (e) {
    notify(getErrorMessage(e));
  } finally {
    setMenuItemLoading(false);
  }
}
  async function deleteMenuItem(itemId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this food item?"
    );

    if (!confirmDelete) return;
    if (editingMenuItemId === itemId) {
  setEditingMenuItemId(null);

  setMenuItemForm({
    dayOfWeek: "MONDAY",
    session: "LUNCH",
    name: "",
    description: "",
    vegetarian: true,
    imageUrl: ""
  });
}

    try {
      setMenuItemLoading(true);

      await api.delete(`/menus/items/${itemId}`);

      await refreshWeeklyMenus();

      notify("Food item deleted successfully.");
    } catch (e) {
      notify(getErrorMessage(e));
    } finally {
      setMenuItemLoading(false);
    }
  }
  // SAVE MEAL PLAN
  async function saveMealPlan(event) {
    event.preventDefault();

    try {
      const payload = {
        ...planForm,
        name: planForm.name.trim(),
        description: planForm.description.trim(),
        price: Number(planForm.price)
      };

      if (editingPlanId) {
        await api.put(`/meal-plans/${editingPlanId}`, payload);
        notify("Meal plan updated successfully.");
      } else {
        await api.post("/meal-plans", payload);
        notify("Meal plan created successfully.");
      }

      setPlanForm({
        name: "",
        description: "",
        duration: "DAILY",
        price: "",
        active: true
      });

      setEditingPlanId(null);
      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  // EDIT MEAL PLAN
  function startEditPlan(plan) {
    setEditingPlanId(plan.id);

    setPlanForm({
      name: plan.name || "",
      description: plan.description || "",
      duration: plan.duration || "DAILY",
      price: String(plan.price ?? ""),
      active: plan.active !== false
    });

    document
      .getElementById("admin-meal-plans")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  // DEACTIVATE MEAL PLAN
  async function deleteMealPlan(id) {
    if (!window.confirm("Deactivate this meal plan?")) return;

    try {
      await api.delete(`/meal-plans/${id}`);

      notify("Meal plan deactivated successfully.");

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  // GENERATE DELIVERIES
  async function generateDeliveries() {
    try {
      await api.post("/admin/deliveries/generate", {
        date: getTodayDate()
      });

      notify("Today's deliveries generated.");

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  // MARK ORDER PREPARED
  async function markPrepared(id) {
    try {
      await api.put(`/kitchen/deliveries/${id}/prepared`);

      notify("Order marked as prepared.");

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  // ASSIGN DELIVERY STAFF
  async function assignDelivery(id) {
    const deliveryStaffId = assignments[id];

    if (!deliveryStaffId) {
      notify("Please select delivery staff.");
      return;
    }

    try {
      await api.put(`/deliveries/${id}/assign`, {
        deliveryStaffId: Number(deliveryStaffId)
      });

      notify("Delivery staff assigned successfully.");

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  // UPDATE DELIVERY STATUS
  async function updateDeliveryStatus(id, status) {
    try {
      await api.put(`/deliveries/${id}/status`, { status });

      notify("Delivery status updated.");

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  
  // PAUSE / RESUME SUBSCRIPTION
  async function changeSubscription(id, action) {
    try {
      await api.put(`/subscriptions/${id}/${action}`);

      notify(
        action === "pause"
          ? "Subscription paused."
          : "Subscription resumed."
      );

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  // ADMIN APPROVE / REJECT SUBSCRIPTION
  async function adminSubscriptionAction(id, action) {
    try {
      await api.put(`/subscriptions/${id}/${action}`);

      notify(
        action === "approve"
          ? "Subscription approved successfully."
          : "Subscription rejected successfully."
      );

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  
  // DEMO PAYMENT
  async function simulatePayment(subscriptionId) {
    try {
      await api.post("/payments/simulate", { subscriptionId });

      notify("Demo payment completed successfully.");

      await load();
    } catch (e) {
      notify(getErrorMessage(e));
    }
  }

  function getStatus(item) {
    return (
      item.status ||
      item.subscriptionStatus ||
      item.deliveryStatus ||
      "N/A"
    );
  }

  if (!user) return null;

  return (
  <div
  className={`dashboard-shell ${role?.toLowerCase()}-dashboard`}
  style={{
    maxWidth: 1150,
    margin: "25px auto",
    padding: "0 15px"
  }}
>
      {/* DASHBOARD HEADER */}
      <div style={panelStyle}>
        <h2 style={{ color: "#29452b", marginTop: 0 }}>
          My SmartTiffin Dashboard
        </h2>

        <p>
          Welcome, <b>{user.fullName}</b>
        </p>

        <p>
          Role: <b>{role}</b>
        </p>

        <button style={secondaryButton} onClick={load}>
          {loading ? "Refreshing..." : "Refresh Dashboard"}
        </button>

        {error && (
          <p style={{ color: "#a32626" }}>{error}</p>
        )}
      </div>

      {/* CUSTOMER DASHBOARD */}
      {role === "CUSTOMER" && (
        <>
          <div style={panelStyle}>
            <h3>My Subscriptions</h3>

            {subscriptions.length === 0 ? (
              <p>No subscriptions found.</p>
            ) : (
              subscriptions.map((item, index) => (
                <div
                  key={item.id || index}
                  style={{
                    borderTop: "1px solid #e7eadf",
                    padding: 12
                  }}
                >
                  <h4>
                    {item.mealPlanName || item.planName || "Meal Plan"}
                  </h4>

                  <p>Session: {item.mealSession || "N/A"}</p>
                  <p>Status: <b>{getStatus(item)}</b></p>
                  <p>Price: {money(item.price)}</p>

                  {String(getStatus(item)).toUpperCase() === "ACTIVE" ? (
                    <button
                      style={secondaryButton}
                      onClick={() => changeSubscription(item.id, "pause")}
                    >
                      Pause Subscription
                    </button>
                  ) : String(getStatus(item)).toUpperCase() === "PAUSED" ? (
                    <button
                      style={buttonStyle}
                      onClick={() => changeSubscription(item.id, "resume")}
                    >
                      Resume Subscription
                    </button>
                  ) : null}

                  <button
                    style={buttonStyle}
                    onClick={() => simulatePayment(item.id)}
                  >
                    Make Demo Payment
                  </button>
                </div>
              ))
            )}
          </div>

          <div style={panelStyle}>
            <h3>My Delivery History</h3>

            {deliveries.length === 0 ? (
              <p>No delivery records found.</p>
            ) : (
              deliveries.map((item, index) => (
                <div
                  key={item.id || index}
                  style={{
                    borderTop: "1px solid #e7eadf",
                    padding: 12
                  }}
                >
                  <b>Order #{item.id}</b>
                  <p>Date: {item.deliveryDate || item.date || "N/A"}</p>
                  <p>Status: <b>{getStatus(item)}</b></p>
                </div>
              ))
            )}
          </div>
          {/* RENEWAL REMINDERS */}
<div style={{
  background: "#fff8e8",
  border: "1px solid #f0d89b",
  borderRadius: 10,
  padding: 16,
  marginTop: 20
}}>
  <h3>Subscription Renewal Reminders</h3>

  {renewalReminders.length === 0 ? (
    <p>No upcoming renewal reminders.</p>
  ) : (
    renewalReminders.map((item) => (
      <div
        key={item.subscriptionId}
        style={{
          padding: 10,
          borderTop: "1px solid #ead9ae"
        }}
      >
        <b>{item.planName}</b>
        <p>{item.message}</p>
        <p>Renew by: {item.renewBy}</p>
      </div>
    ))
  )}
</div>

          <div style={panelStyle}>
            <h3>My Payment History</h3>

            {payments.length === 0 ? (
              <p>No payment records found.</p>
            ) : (
              payments.map((item, index) => (
                <div
                  key={item.id || index}
                  style={{
                    borderTop: "1px solid #e7eadf",
                    padding: 12
                  }}
                >
                  <b>Payment #{item.id}</b>
                  <p>Amount: {money(item.amount)}</p>
                  <p>Status: {getStatus(item)}</p>
                  <p>Date: {item.paymentDate || item.createdAt || "N/A"}</p>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* ADMIN DASHBOARD */}
      {role === "ADMIN" && (
        <>
          <div style={panelStyle}>
            <h3>Admin Overview</h3>

            {stats ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
                  gap: 12
                }}
              >
                {[
                  ["Customers", stats.customers],
                  ["Active Subscriptions", stats.activeSubscriptions],
                  ["Active Meal Plans", stats.activeMealPlans],
                  ["Today's Deliveries", stats.todayDeliveries],
                  ["Payment Records", stats.paymentRecords]
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      background: "#f7f8f2",
                      padding: 14,
                      borderRadius: 10
                    }}
                  >
                    <b>{label}</b>
                    <h2>{value ?? 0}</h2>
                  </div>
                ))}
              </div>
            ) : (
              <p>Dashboard statistics are unavailable.</p>
            )}
          </div>

          {/* MEAL PLAN MANAGEMENT */}
          <div style={panelStyle} id="admin-meal-plans">
            <h3>Meal Plan Management</h3>

            <form onSubmit={saveMealPlan}>
              <input
                style={inputStyle}
                required
                placeholder="Meal plan name"
                value={planForm.name}
                onChange={e =>
                  setPlanForm({ ...planForm, name: e.target.value })
                }
              />

              <textarea
                style={inputStyle}
                placeholder="Description"
                value={planForm.description}
                onChange={e =>
                  setPlanForm({ ...planForm, description: e.target.value })
                }
              />

              <select
                style={inputStyle}
                value={planForm.duration}
                onChange={e =>
                  setPlanForm({ ...planForm, duration: e.target.value })
                }
              >
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
              </select>

              <input
                style={inputStyle}
                type="number"
                min="1"
                required
                placeholder="Price"
                value={planForm.price}
                onChange={e =>
                  setPlanForm({ ...planForm, price: e.target.value })
                }
              />

              <label>
                <input
                  type="checkbox"
                  checked={planForm.active}
                  onChange={e =>
                    setPlanForm({ ...planForm, active: e.target.checked })
                  }
                />
                {" "}Active
              </label>

              <br />

              <button style={buttonStyle} type="submit">
                {editingPlanId ? "Update Meal Plan" : "Create Meal Plan"}
              </button>

              {editingPlanId && (
                <button
                  type="button"
                  style={secondaryButton}
                  onClick={() => {
                    setEditingPlanId(null);
                    setPlanForm({
                      name: "",
                      description: "",
                      duration: "DAILY",
                      price: "",
                      active: true
                    });
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>

            <h4>Existing Meal Plans</h4>

            {mealPlans.map(plan => (
              <div
                key={plan.id}
                style={{
                  borderTop: "1px solid #e7eadf",
                  padding: 12
                }}
              >
                <b>{plan.name}</b>
                <p>{plan.description}</p>
                <p>{money(plan.price)} · {plan.duration}</p>
                <p>Status: {plan.active ? "Active" : "Inactive"}</p>

                <button
                  style={secondaryButton}
                  onClick={() => startEditPlan(plan)}
                >
                  Edit
                </button>

                <button
                  style={{ ...buttonStyle, background: "#a32626" }}
                  onClick={() => deleteMealPlan(plan.id)}
                >
                  Deactivate
                </button>
              </div>
            ))}
          </div>

          {/* WEEKLY MENU MANAGEMENT */}
          <div style={panelStyle} id="admin-weekly-menu">
            <h3>Weekly Menu Management</h3>

            <div
              style={{
                background: "#f7f8f2",
                padding: 14,
                borderRadius: 10,
                marginBottom: 18
              }}
            >
              <h4>Create Weekly Menu</h4>

              <form onSubmit={editingWeeklyMenuId ? updateWeeklyMenu : createWeeklyMenu}>
                <input
                  style={inputStyle}
                  required
                  placeholder="Weekly menu title"
                  value={weeklyMenuForm.title}
                  onChange={e =>
                    setWeeklyMenuForm({
                      ...weeklyMenuForm,
                      title: e.target.value
                    })
                  }
                />

                <label>Week Start Date:</label>

                <input
                  style={inputStyle}
                  type="date"
                  required
                  value={weeklyMenuForm.weekStartDate}
                  onChange={e =>
                    setWeeklyMenuForm({
                      ...weeklyMenuForm,
                      weekStartDate: e.target.value
                    })
                  }
                />

                <button
  style={buttonStyle}
  type="submit"
  disabled={weeklyMenusLoading}
>
  {weeklyMenusLoading
    ? "Saving..."
    : editingWeeklyMenuId
      ? "Save Changes"
      : "Create Weekly Menu"}
</button>

{editingWeeklyMenuId && (
  <button
    type="button"
    style={{ ...buttonStyle, background: "#777" }}
    onClick={() => {
      setEditingWeeklyMenuId(null);
      setWeeklyMenuForm({
        title: "",
        weekStartDate: getTodayDate()
      });
    }}
  >
    Cancel Edit
  </button>
)}
              </form>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap"
              }}
            >
              <h4>Existing Weekly Menus</h4>
              <p>Menus Loaded: {weeklyMenus.length}</p>

              <button
                type="button"
                style={buttonStyle}
                onClick={refreshWeeklyMenus}
                disabled={weeklyMenusLoading}
              >
                {weeklyMenusLoading ? "Loading..." : "Refresh Menus"}
              </button>
            </div>

            {weeklyMenusError && (
              <p style={{ color: "#a32626" }}>{weeklyMenusError}</p>
            )}

            {weeklyMenus.length === 0 && (
              <p>No weekly menus found. Create your first menu.</p>
            )}

            {weeklyMenus.length > 0 && (
              <>
                <label>Select Weekly Menu:</label>

                <select
                  style={inputStyle}
                  value={selectedWeeklyMenuId}
                  onChange={e => setSelectedWeeklyMenuId(e.target.value)}
                >
                  {weeklyMenus.map(menu => (
                    <option key={menu.id} value={menu.id}>
                      {menu.title} - {menu.weekStartDate}
                    </option>
                  ))}
                </select>
                                <button
                  type="button"
                  style={buttonStyle}
                  disabled={!selectedWeeklyMenu}
                  onClick={() => editWeeklyMenu(selectedWeeklyMenu)}
                >
                  Edit Selected Weekly Menu
                </button>
                <button
  type="button"
  style={{
    ...buttonStyle,
    background: "#dc3545",
    marginLeft: 10
  }}
  disabled={!selectedWeeklyMenu}
  onClick={deleteSelectedWeeklyMenu}
>
  Delete Selected Weekly Menu
</button>
              </>
            )}

            {selectedWeeklyMenu && (
              <>
                <div
                  style={{
                    background: "#f7f8f2",
                    padding: 14,
                    borderRadius: 10,
                    marginTop: 16
                  }}
                >
                  <h4>Add Food Item</h4>

                  <p>
                    Selected Menu: <b>{selectedWeeklyMenu.title}</b>
                  </p>

                 <form onSubmit={saveMenuItem}>
  <select
    style={inputStyle}
    value={menuItemForm.dayOfWeek}
    onChange={e =>
      setMenuItemForm({
        ...menuItemForm,
        dayOfWeek: e.target.value
      })
    }
  >
    {[
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
      "SUNDAY"
    ].map(day => (
      <option key={day} value={day}>{day}</option>
    ))}
  </select>

  <select
    style={inputStyle}
    value={menuItemForm.session}
    onChange={e =>
      setMenuItemForm({
        ...menuItemForm,
        session: e.target.value
      })
    }
  >
    <option value="LUNCH">Lunch</option>
    <option value="DINNER">Dinner</option>
  </select>

  <input
    style={inputStyle}
    required
    placeholder="Food item name"
    value={menuItemForm.name}
    onChange={e =>
      setMenuItemForm({
        ...menuItemForm,
        name: e.target.value
      })
    }
  />

  <input
    style={inputStyle}
    placeholder="Food description"
    value={menuItemForm.description}
    onChange={e =>
      setMenuItemForm({
        ...menuItemForm,
        description: e.target.value
      })
    }
  />

  <input
    style={inputStyle}
    type="url"
    placeholder="Image URL (optional)"
    value={menuItemForm.imageUrl}
    onChange={e =>
      setMenuItemForm({
        ...menuItemForm,
        imageUrl: e.target.value
      })
    }
  />

  {menuItemForm.imageUrl.trim() && (
    <div style={{ margin: "10px 0" }}>
      <p>Image Preview:</p>
      <img
        src={menuItemForm.imageUrl}
        alt="Food preview"
        onError={handleImageError}
        style={{
          width: 150,
          height: 110,
          objectFit: "cover",
          borderRadius: 10,
          background: "#f0f3e9"
        }}
      />
    </div>
  )}

  <label>
    <input
      type="checkbox"
      checked={menuItemForm.vegetarian}
      onChange={e =>
        setMenuItemForm({
          ...menuItemForm,
          vegetarian: e.target.checked
        })
      }
    />
    {" "}Vegetarian
  </label>

  <br />

  <button
    style={buttonStyle}
    type="submit"
    disabled={menuItemLoading}
  >
    {menuItemLoading
      ? "Please wait..."
      : editingMenuItemId
        ? "Update Food Item"
        : "Add Food Item"}
  </button>

  {editingMenuItemId && (
    <button
      type="button"
      style={buttonStyle}
      onClick={() => {
        setEditingMenuItemId(null);
        setMenuItemForm({
          dayOfWeek: "MONDAY",
          session: "LUNCH",
          name: "",
          description: "",
          vegetarian: true,
          imageUrl: ""
        });
      }}
    >
      Cancel Edit
    </button>
  )}
</form>
                </div>

                {/* FOOD ITEMS WITH DIFFERENT IMAGES */}
                <div style={{ marginTop: 18 }}>
                  <h4>Menu Items - {selectedWeeklyMenu.title}</h4>

                  {selectedWeeklyMenu.items?.length > 0 ? (
                    selectedWeeklyMenu.items.map((item, index) => (
                      <div
                        key={item.id || index}
                        style={{
                          borderTop: "1px solid #e7eadf",
                          padding: 12,
                          display: "flex",
                          gap: 15,
                          alignItems: "center",
                          flexWrap: "wrap"
                        }}
                      >
                        <img
                          src={getFoodImage(item, index)}
                          alt={item.name || "Food item"}
                          loading="lazy"
                          onError={handleImageError}
                          style={{
                            width: 120,
                            height: 90,
                            objectFit: "cover",
                            borderRadius: 10,
                            background: "#f0f3e9",
                            flexShrink: 0
                          }}
                        />

                        <div style={{ flex: 1, minWidth: 160 }}>
                          <b>{item.dayOfWeek} · {item.session}</b>

                          <p style={{ margin: "8px 0" }}>
                            {item.name}
                          </p>

                          <small>
                            {item.description || "No description"}
                          </small>

                          <p>
                            {item.vegetarian
                              ? "🌿 Vegetarian"
                              : "Non-vegetarian"}
                          </p>
                          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
  <button
    type="button"
    style={buttonStyle}
    onClick={() => editMenuItem(item)}
  >
    Edit
  </button>

  <button
    type="button"
    style={{
      ...buttonStyle,
      background: "#dc3545"
    }}
    onClick={() => deleteMenuItem(item.id)}
  >
    Delete
  </button>
</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No food items added yet.</p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* ADMIN DELIVERY MANAGEMENT */}
          <div style={panelStyle}>
            <h3>Delivery Management</h3>

            <button style={buttonStyle} onClick={generateDeliveries}>
              Generate Today's Deliveries
            </button>

            {deliveries.map(item => (
              <div
                key={item.id}
                style={{
                  borderTop: "1px solid #e7eadf",
                  padding: 12
                }}
              >
                <b>Order #{item.id}</b>
                <p>Status: {getStatus(item)}</p>

                {String(getStatus(item)).toUpperCase() === "PREPARED" && (
                  <>
                    <select
                      style={inputStyle}
                      value={assignments[item.id] || ""}
                      onChange={e =>
                        setAssignments({
                          ...assignments,
                          [item.id]: e.target.value
                        })
                      }
                    >
                      <option value="">Select Delivery Staff</option>

                      {staff.map(person => (
                        <option key={person.id} value={person.id}>
                          {person.fullName || person.name || person.email}
                        </option>
                      ))}
                    </select>

                    <button
                      style={buttonStyle}
                      onClick={() => assignDelivery(item.id)}
                    >
                      Assign Delivery Staff
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* ADMIN SUBSCRIPTIONS */}
         
<div style={panelStyle}>
  <h3>All Subscriptions</h3>

  {subscriptions.length === 0 ? (
    <p>No subscriptions found.</p>
  ) : (
    subscriptions.map((item, index) => (
      <div
        key={item.id || index}
        style={{
          borderTop: "1px solid #e7eadf",
          padding: 12
        }}
      >
        <b>Subscription #{item.id}</b>
        <p>Customer: {item.customerName || "Customer"}</p>
        <p>Plan: {item.mealPlanName || item.planName || "N/A"}</p>
        <p>Status: <b>{getStatus(item)}</b></p>

        {String(getStatus(item)).toUpperCase() === "PENDING" && (
          <div style={{ display: "flex", gap: 10 }}>
            <button
              style={buttonStyle}
              onClick={() => adminSubscriptionAction(item.id, "approve")}
            >
              Approve
            </button>

            <button
              style={secondaryButton}
              onClick={() => adminSubscriptionAction(item.id, "reject")}
            >
              Reject
            </button>
          </div>
        )}
      </div>
    ))
  )}
</div>



          {/* ADMIN PAYMENTS */}
          <div style={panelStyle}>
            <h3>All Payments</h3>

            {payments.map((item, index) => (
              <div
                key={item.id || index}
                style={{
                  borderTop: "1px solid #e7eadf",
                  padding: 12
                }}
              >
                <b>Payment #{item.id}</b>
                <p>Amount: {money(item.amount)}</p>
                <p>Status: {getStatus(item)}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* KITCHEN STAFF DASHBOARD */}
      {role === "KITCHEN_STAFF" && (
        <div style={panelStyle}>
          <h3>Kitchen Staff - Today's Orders</h3>

          {deliveries.length === 0 ? (
            <p>No orders available today.</p>
          ) : (
            deliveries.map((item, index) => (
              <div
                key={item.id || index}
                style={{
                  borderTop: "1px solid #e7eadf",
                  padding: 12
                }}
              >
                <b>Order #{item.id}</b>
                <p>Meal: {item.mealSession || "N/A"}</p>
                <p>Status: {getStatus(item)}</p>

                {String(getStatus(item)).toUpperCase() !== "PREPARED" &&
                 String(getStatus(item)).toUpperCase() !== "COMPLETED" && (
                  <button
                    style={buttonStyle}
                    onClick={() => markPrepared(item.id)}
                  >
                    Mark as Prepared
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* DELIVERY STAFF DASHBOARD */}
      {role === "DELIVERY_STAFF" && (
        <div style={panelStyle}>
          <h3>Delivery Staff - Assigned Orders</h3>

          {deliveries.length === 0 ? (
            <p>No deliveries assigned today.</p>
          ) : (
            deliveries.map((item, index) => (
              <div
                key={item.id || index}
                style={{
                  borderTop: "1px solid #e7eadf",
                  padding: 12
                }}
              >
                <b>Order #{item.id}</b>

                <p>
                  Delivery Address: {item.fullAddress || item.address || "N/A"}
                </p>

                <p>City: {item.city || "N/A"}</p>
                <p>Status: <b>{getStatus(item)}</b></p>

                {String(getStatus(item)).toUpperCase() === "ASSIGNED" && (
  <button
    style={buttonStyle}
    onClick={() =>
      updateDeliveryStatus(item.id, "OUT_FOR_DELIVERY")
    }
  >
    Mark as Out for Delivery
  </button>
)}

{String(getStatus(item)).toUpperCase() === "OUT_FOR_DELIVERY" && (
  <>
    <button
      style={buttonStyle}
      onClick={() =>
        updateDeliveryStatus(item.id, "COMPLETED")
      }
    >
      Mark as Completed
    </button>

    <button
      style={{ ...buttonStyle, background: "#a32626" }}
      onClick={() =>
        updateDeliveryStatus(item.id, "FAILED")
      }
    >
      Mark as Failed
    </button>
  </>
)}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;

        