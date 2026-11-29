import React, { useEffect, useState } from "react";
import "./styles.css";
import api, { getErrorMessage } from "./api";
import Dashboard from "./Dashboard.jsx";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=800";

const SAMPLE_FOOD_IMAGES = [
  "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800",
  "https://images.unsplash.com/photo-1568901346375-23c9450c7bcd?w=800"
];

const kitchens = [
  {
    name: "Aai's Kitchen",
    area: "Kothrud, Pune",
    rating: "4.8",
    price: 89,
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800"
  },
  {
    name: "Daily Dabba",
    area: "Baner, Pune",
    rating: "4.7",
    price: 99,
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800"
  },
  {
    name: "Ghar Ka Khana",
    area: "Wakad, Pune",
    rating: "4.9",
    price: 109,
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=800"
  }
];

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(price || 0));
}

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

const authInputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px",
  marginBottom: "15px",
  border: "1px solid #ddd",
  borderRadius: "7px",
  fontSize: "14px"
};

const roleOptions = [
  { label: "🛡️ Admin Login", role: "ADMIN" },
  { label: "👨‍🍳 Kitchen Staff", role: "KITCHEN_STAFF" },
  { label: "🚚 Delivery Staff", role: "DELIVERY_STAFF" },
  { label: "👤 Customer Login", role: "CUSTOMER" }
];

function App() {
  const [location, setLocation] = useState("");
  const [meal, setMeal] = useState("Lunch");
  const [message, setMessage] = useState("");

  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState("");
  const [planSearch, setPlanSearch] = useState("");
  const [planSort, setPlanSort] = useState("default");
const [planDurationFilter, setPlanDurationFilter] = useState("ALL");

  const [weeklyMenus, setWeeklyMenus] = useState([]);
  const [menusLoading, setMenusLoading] = useState(true);
  const [menusError, setMenusError] = useState("");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("smarttiffin_user")) || null;
    } catch {
      return null;
    }
  });

  // Authentication states
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("CUSTOMER");

  const [authForm, setAuthForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: ""
  });

  // Subscription states
  const [subscriptionOpen, setSubscriptionOpen] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [subscriptionForm, setSubscriptionForm] = useState({
    mealSession: "LUNCH",
    fullAddress: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    landmark: "",
    preferences: ""
  });

  const notify = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3500);
  };

  // Load meal plans and weekly menus
  useEffect(() => {
    let active = true;

    async function loadMealPlans() {
      try {
        const response = await api.get("/meal-plans");

        if (active) {
          setPlans(Array.isArray(response.data) ? response.data : []);
          setPlansError("");
        }
      } catch (error) {
        if (active) {
          setPlansError(getErrorMessage(error));
        }
      } finally {
        if (active) setPlansLoading(false);
      }
    }

    async function loadWeeklyMenus() {
      try {
        const response = await api.get("/menus/weekly");

        if (active) {
          const data = response.data;

          setWeeklyMenus(
            Array.isArray(data) ? data : data ? [data] : []
          );

          setMenusError("");
        }
      } catch (error) {
        if (active) {
          setMenusError(getErrorMessage(error));
        }
      } finally {
        if (active) setMenusLoading(false);
      }
    }

    loadMealPlans();
    loadWeeklyMenus();

    return () => {
      active = false;
    };
  }, []);

  // Search and filter active meal plans
  const visiblePlans = plans
  .filter((plan) => {
    const isActive = plan.active !== false;
    const searchText = planSearch.toLowerCase().trim();

    const matchesSearch =
      (plan.name || "").toLowerCase().includes(searchText) ||
      (plan.description || "").toLowerCase().includes(searchText) ||
      String(plan.duration || "").toLowerCase().includes(searchText) ||
      String(plan.price || "").toLowerCase().includes(searchText);

    const matchesDuration =
      planDurationFilter === "ALL" ||
      String(plan.duration || "").toUpperCase() === planDurationFilter;

    return isActive && matchesSearch && matchesDuration;
  })
  .sort((a, b) => {
    if (planSort === "price-low") {
      return Number(a.price || 0) - Number(b.price || 0);
    }

    if (planSort === "price-high") {
      return Number(b.price || 0) - Number(a.price || 0);
    }

    if (planSort === "name") {
      return (a.name || "").localeCompare(b.name || "");
    }

    return 0;
  });

  // Open login
  function openLogin() {
    setAuthMode("login");
    setSelectedRole("CUSTOMER");

    setAuthForm({
      fullName: "",
      email: "",
      password: "",
      phone: ""
    });

    setAuthOpen(true);
  }

  // Open registration
  function openRegister() {
    setAuthMode("register");
    setSelectedRole("CUSTOMER");

    setAuthForm({
      fullName: "",
      email: "",
      password: "",
      phone: ""
    });

    setAuthOpen(true);
  }

  // Authentication form changes
  function handleFormChange(event) {
    const { name, value } = event.target;

    setAuthForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  // Register and login
  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthLoading(true);

    try {
      let response;

      if (authMode === "register") {
        response = await api.post("/auth/register", {
          fullName: authForm.fullName.trim(),
          email: authForm.email.trim(),
          password: authForm.password,
          phone: authForm.phone.trim()
        });
      } else {
        response = await api.post("/auth/login", {
          email: authForm.email.trim(),
          password: authForm.password
        });

        const actualRole = String(
          response.data.user?.role || ""
        ).toUpperCase().replace(/^ROLE_/, "");

        if (actualRole !== selectedRole) {
          notify(
            `This account does not have ${selectedRole.replace(
              "_",
              " "
            )} access.`
          );
          return;
        }
      }

      const token = response.data.token;
      const userData = response.data.user;

      if (!token || !userData) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("smarttiffin_token", token);
      localStorage.setItem("smarttiffin_user", JSON.stringify(userData));

      setUser(userData);
      setAuthOpen(false);

      setAuthForm({
        fullName: "",
        email: "",
        password: "",
        phone: ""
      });

      notify(
        authMode === "register"
          ? "Registration successful! Welcome to SmartTiffin."
          : "Login successful! Welcome back."
      );
    } catch (error) {
      notify(getErrorMessage(error));
    } finally {
      setAuthLoading(false);
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("smarttiffin_token");
    localStorage.removeItem("smarttiffin_user");

    setUser(null);
    notify("You have been logged out.");
  }

  // Select meal plan
  function handleChoosePlan(plan) {
    if (!user) {
      notify("Please login before choosing a meal plan.");
      openLogin();
      return;
    }

    setSelectedPlan(plan);

    setSubscriptionForm({
      mealSession: "LUNCH",
      fullAddress: "",
      city: "",
      state: "Maharashtra",
      pincode: "",
      landmark: "",
      preferences: ""
    });

    setSubscriptionOpen(true);
  }

  // Update subscription form
  function handleSubscriptionChange(event) {
    const { name, value } = event.target;

    setSubscriptionForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  // Submit subscription to backend
  async function handleSubscriptionSubmit(event) {
    event.preventDefault();

    if (!selectedPlan) {
      notify("Please select a meal plan.");
      return;
    }

    if (
      !subscriptionForm.fullAddress.trim() ||
      !subscriptionForm.city.trim() ||
      !subscriptionForm.state.trim()
    ) {
      notify("Please enter your full address, city and state.");
      return;
    }

    const pincode = subscriptionForm.pincode.trim();

    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      notify("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    setSubscriptionLoading(true);

    try {
      const response = await api.post("/subscriptions", {
        mealPlanId: selectedPlan.id,
        mealSession: subscriptionForm.mealSession,
        fullAddress: subscriptionForm.fullAddress.trim(),
        city: subscriptionForm.city.trim(),
        state: subscriptionForm.state.trim(),
        pincode: pincode,
        landmark: subscriptionForm.landmark.trim(),
        preferences: subscriptionForm.preferences.trim()
      });

      setSubscriptionOpen(false);
      setSelectedPlan(null);

      notify("Subscription created successfully!");

      console.log("Subscription response:", response.data);
    } catch (error) {
      notify(getErrorMessage(error));
    } finally {
      setSubscriptionLoading(false);
    }
  }

  return (
    <div className="app">

      <div className="topbar">
        Freshly cooked meals • Flexible subscriptions • Delivered with care
      </div>

      {/* HEADER */}
      <header className="header">

        <a href="#home" className="logo">
          🥗 Smart<span>Tiffin</span>
          <small>HOMELY FOOD, EVERY DAY</small>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#kitchens">Kitchens</a>
          <a href="#plans">Meal Plans</a>
          <a href="#menu">Weekly Menu</a>
          <a href="#how">How it Works</a>
        </nav>

        {user ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px"
            }}
          >
            <span style={{ fontSize: "13px", fontWeight: "600" }}>
              Hi, {user.fullName}
            </span>

            <button className="header-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <button className="header-button" onClick={openLogin}>
            Login
          </button>
        )}

      </header>

      {user && <Dashboard user={user} notify={notify} />}

      <main>

        {/* HERO */}
        <section className="hero" id="home">

          <div className="hero-content">

            <span className="eyebrow">
              YOUR DAILY DOSE OF HOMELY HAPPINESS
            </span>

            <h1>
              Good food.<br />
              <em>Good mood.</em><br />
              Every single day.
            </h1>

            <p>
              Discover freshly prepared tiffins from local kitchens.
              Choose what you love and enjoy food that feels like home.
            </p>

            <div className="search-box">

              <div className="search-location">
                <label>DELIVERING TO</label>

                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your area or pincode"
                />
              </div>

              <div className="meal-select">
                <label>MEAL TIME</label>

                <select
                  value={meal}
                  onChange={(e) => setMeal(e.target.value)}
                >
                  <option>Lunch</option>
                  <option>Dinner</option>
                </select>
              </div>

              <button
                onClick={() =>
                  notify(
                    location
                      ? `Selected ${meal} for ${location}.`
                      : "Please enter your area first."
                  )
                }
              >
                Find My Tiffin →
              </button>

            </div>

            <div className="trust">
              ★★★★★ Loved for the taste of home
            </div>

          </div>
        </section>

        {/* BENEFITS */}
        <section className="benefits">

          <div>
            🥗 <b>Freshly Prepared</b>
            <small>Cooked every day</small>
          </div>

          <div>
            🏡 <b>Local Kitchens</b>
            <small>Made close to you</small>
          </div>

          <div>
            📅 <b>Flexible Plans</b>
            <small>Daily, weekly, monthly</small>
          </div>

          <div>
            💚 <b>Homely Food</b>
            <small>Comfort in every dabba</small>
          </div>

        </section>

        {/* CATEGORIES */}
        <section className="section">

          <div className="section-heading">

            <span className="eyebrow dark">
              A LITTLE SOMETHING FOR EVERYONE
            </span>

            <h2>
              What are you craving <em>today?</em>
            </h2>

            <p>Find the food that feels right for you.</p>

          </div>

          <div className="categories">

            {[
              "🥘 Maharashtrian",
              "🍛 North Indian",
              "🌿 Jain Food",
              "🥑 Healthy Meals",
              "🏡 Homestyle Veg",
              "🥥 South Indian"
            ].map((item) => (
              <button
                key={item}
                onClick={() => notify(item + " selected.")}
              >
                {item} <span>↗</span>
              </button>
            ))}

          </div>
        </section>

        {/* KITCHENS */}
        <section className="section kitchens" id="kitchens">

          <div className="section-heading">

            <span className="eyebrow dark">
              GOOD FOOD, MADE NEAR YOU
            </span>

            <h2>
              Meet your neighbourhood <em>kitchens.</em>
            </h2>

          </div>

          <div className="kitchen-grid">

            {kitchens.map((kitchen) => (
              <article className="kitchen-card" key={kitchen.name}>

                <div className="kitchen-image">

                  <img
                    src={kitchen.image}
                    alt={kitchen.name}
                    loading="lazy"
                    onError={handleImageError}
                  />

                  <span>Sample Kitchen</span>

                </div>

                <div className="kitchen-info">

                  <div className="kitchen-title">
                    <h3>{kitchen.name}</h3>
                    <b>★ {kitchen.rating}</b>
                  </div>

                  <p>⌖ {kitchen.area}</p>

                  <div className="kitchen-bottom">

                    <b>From {formatPrice(kitchen.price)}</b>

                    <button
                      onClick={() =>
                        notify("Kitchen information is sample project data.")
                      }
                    >
                      View Kitchen →
                    </button>

                  </div>

                </div>
              </article>
            ))}

          </div>

          <p className="demo-note">
            Sample kitchen details for the project demonstration.
          </p>

        </section>

        {/* FEATURE */}
        <section className="feature">

          <div className="feature-image"></div>

          <div className="feature-content">

            <span className="eyebrow">
              YOUR ROUTINE, YOUR WAY
            </span>

            <h2>
              Make room for<br />
              <em>better everyday.</em>
            </h2>

            <p>
              No more last-minute food decisions.
              Pick a plan that fits your routine and enjoy
              a little taste of home every day.
            </p>

            <a href="#plans">Find Your Plan →</a>

          </div>

        </section>

        {/* MEAL PLANS */}
        <section className="section plans" id="plans">

          <div className="section-heading center">

            <span className="eyebrow dark">
              SIMPLE, FLEXIBLE, DELICIOUS
            </span>

            <h2>
              A plan for every <em>kind of day.</em>
            </h2>

            <p>Choose a subscription that suits your lifestyle.</p>

          </div>

          {/* MEAL PLAN SEARCH */}
          <div className="meal-plan-search">

            <span className="search-icon">⌕</span>

            <input
              type="text"
              value={planSearch}
              onChange={(e) => setPlanSearch(e.target.value)}
              placeholder="Search meal plans... Daily, Weekly, Monthly"
              aria-label="Search meal plans"
            />

            {planSearch && (
              <button
                type="button"
                onClick={() => setPlanSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}

          </div>
          <div className="meal-plan-filters">
  <select
    value={planDurationFilter}
    onChange={(e) => setPlanDurationFilter(e.target.value)}
  >
    <option value="ALL">All Durations</option>
    <option value="DAILY">Daily</option>
    <option value="WEEKLY">Weekly</option>
    <option value="MONTHLY">Monthly</option>
  </select>

  <select
    value={planSort}
    onChange={(e) => setPlanSort(e.target.value)}
  >
    <option value="default">Default Sorting</option>
    <option value="price-low">Price: Low to High</option>
    <option value="price-high">Price: High to Low</option>
    <option value="name">Name: A to Z</option>
  </select>
</div>
                    {plansLoading && (
            <p className="demo-note">
              Loading meal plans from SmartTiffin database...
            </p>
          )}

          {plansError && (
            <p className="demo-note">
              Could not load meal plans: {plansError}
            </p>
          )}

          {!plansLoading && !plansError && visiblePlans.length === 0 && (
            <p className="demo-note">
              {planSearch
                ? "No matching meal plans found. Try another search."
                : "No active meal plans are available right now."}
            </p>
          )}

          {!plansLoading && !plansError && visiblePlans.length > 0 && (

            <>
              <p className="plan-result-count">
                {planSearch
                  ? `${visiblePlans.length} matching plan(s) found`
                  : `${visiblePlans.length} meal plan(s) available`}
              </p>

              <div className="plan-grid">

                {visiblePlans.map((plan, index) => (
                  <article
                    className={
                      index === 1
                        ? "plan-card featured"
                        : "plan-card"
                    }
                    key={plan.id}
                  >

                    {index === 1 && (
                      <span className="popular">MOST LOVED</span>
                    )}

                    <h3>{plan.name}</h3>

                    <p>
                      {plan.description || "Fresh homemade meals for you."}
                    </p>

                    <h2>{formatPrice(plan.price)}</h2>

                    <span>{plan.duration || "Flexible meal plan"}</span>

                    <ul>
                      <li>✓ Freshly prepared food</li>
                      <li>✓ Choose lunch or dinner</li>
                      <li>✓ Convenient delivery</li>
                    </ul>

                    <button onClick={() => handleChoosePlan(plan)}>
                      Choose This Plan →
                    </button>

                  </article>
                ))}

              </div>
            </>

          )}

          <p className="demo-note">
            Meal plans and prices are loaded from the SmartTiffin backend.
          </p>

        </section>

        {/* WEEKLY MENU */}
        <section className="section" id="menu">

          <div className="section-heading center">

            <span className="eyebrow dark">
              FRESH FOOD THROUGHOUT THE WEEK
            </span>

            <h2>
              Explore our <em>weekly menu.</em>
            </h2>

            <p>See the meals available in the SmartTiffin kitchen.</p>

          </div>

          {menusLoading && (
            <p className="demo-note">
              Loading weekly menu...
            </p>
          )}

          {menusError && (
            <p className="demo-note">
              Could not load weekly menu: {menusError}
            </p>
          )}

          {!menusLoading &&
            !menusError &&
            weeklyMenus.filter(
              (menu) => Array.isArray(menu.items) && menu.items.length > 0
            ).length === 0 && (
              <p className="demo-note">
                No weekly menu is available right now.
              </p>
            )}

          {!menusLoading &&
            !menusError &&
            weeklyMenus
              .filter(
                (menu) => Array.isArray(menu.items) && menu.items.length > 0
              )
              .map((menu) => (

                <div key={menu.id} style={{ marginBottom: "35px" }}>

                  <div className="section-heading">

                    <h3
                      style={{
                        fontFamily: "Georgia, serif",
                        fontSize: "23px"
                      }}
                    >
                      {menu.title || "Weekly Menu"}
                    </h3>

                    {menu.weekStartDate && (
                      <p>Week starting: {menu.weekStartDate}</p>
                    )}

                  </div>

                  <div className="kitchen-grid">

                    {menu.items.map((item, index) => (

                      <article
                        className="kitchen-card"
                        key={item.id || index}
                      >

                        <div className="kitchen-image">

                          <img
                            src={getFoodImage(item, index)}
                            alt={item.name || "Weekly meal"}
                            loading="lazy"
                            onError={handleImageError}
                          />

                          <span>
                            {item.dayOfWeek || "Daily Special"}
                          </span>

                        </div>

                        <div className="kitchen-info">

                          <div className="kitchen-title">

                            <h3>{item.name}</h3>

                            <b>{item.session || "Meal"}</b>

                          </div>

                          {item.description && (
                            <p>{item.description}</p>
                          )}

                          <div className="kitchen-bottom">

                            <b
                              style={{
                                fontSize: "11px",
                                color: "#78945f"
                              }}
                            >
                              {item.vegetarian
                                ? "🌿 Vegetarian"
                                : "🍱 Freshly Prepared"}
                            </b>

                          </div>

                        </div>

                      </article>

                    ))}

                  </div>

                </div>

              ))}

        </section>

        {/* HOW IT WORKS */}
        <section className="how" id="how">

          <div className="section-heading center">

            <span className="eyebrow dark">
              GOOD FOOD IN THREE EASY STEPS
            </span>

            <h2>
              Easy as <em>one, two, yum.</em>
            </h2>

          </div>

          <div className="steps">

            <div>
              <span>01</span>
              <h3>🔍 Find your kitchen</h3>
              <p>Explore home kitchens delivering near you.</p>
            </div>

            <div>
              <span>02</span>
              <h3>🏡 Pick your meals</h3>
              <p>Choose your food, meal time and subscription.</p>
            </div>

            <div>
              <span>03</span>
              <h3>🛵 Enjoy your dabba</h3>
              <p>Get fresh food delivered to your doorstep.</p>
            </div>

          </div>

        </section>

        {/* QUOTE */}
        <section className="quote">

          <h2>
            “Some days, all you need is a meal that tastes like home.”
          </h2>

          <p>SmartTiffin — Homely food, every day.</p>
          <p>Fresh Meals. Flexible Plans. Daily Delivery.</p>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">

        <div>

          <a href="#home" className="logo">
            🥗 Smart<span>Tiffin</span>
            <small>HOMELY FOOD, EVERY DAY</small>
          </a>

          <p>Fresh meals. Flexible plans. Daily delivery.</p>

        </div>

        <div>

          <h4>Explore</h4>
          <a href="#kitchens">Kitchens</a>
          <a href="#plans">Meal Plans</a>
          <a href="#menu">Weekly Menu</a>
          <a href="#how">How it Works</a>

        </div>

        <div>

          <h4>Project Details</h4>
          <p>Project No. 5</p>
          <p>Developed by Kartik Patrekar</p>
          <p>Pune, Maharashtra</p>

        </div>

      </footer>

      {/* SUBSCRIPTION FORM */}
      {subscriptionOpen && selectedPlan && (

        <div
          onClick={() => setSubscriptionOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1100,
            padding: "15px",
            overflowY: "auto"
          }}
        >

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "500px",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "25px",
              borderRadius: "14px",
              boxSizing: "border-box"
            }}
          >

            <button
              type="button"
              onClick={() => setSubscriptionOpen(false)}
              style={{
                float: "right",
                border: "none",
                background: "none",
                fontSize: "24px",
                cursor: "pointer"
              }}
            >
              ×
            </button>

            <h2 style={{ color: "#29452b" }}>
              Complete Your Subscription
            </h2>

            <p>
              Selected Plan: <b>{selectedPlan.name}</b>
            </p>

            <p>
              Price: <b>{formatPrice(selectedPlan.price)}</b>
            </p>

            <form
              onSubmit={handleSubscriptionSubmit}
              style={{ marginTop: "20px" }}
            >

              <label>Meal Session</label>

              <select
                name="mealSession"
                value={subscriptionForm.mealSession}
                onChange={handleSubscriptionChange}
                style={authInputStyle}
                required
              >
                <option value="LUNCH">Lunch</option>
                <option value="DINNER">Dinner</option>
              </select>

              <label>Full Delivery Address</label>

              <textarea
                name="fullAddress"
                value={subscriptionForm.fullAddress}
                onChange={handleSubscriptionChange}
                placeholder="House number, street, building..."
                style={authInputStyle}
                required
              />

              <label>City</label>

              <input
                name="city"
                value={subscriptionForm.city}
                onChange={handleSubscriptionChange}
                placeholder="Enter city"
                style={authInputStyle}
                required
              />

              <label>State</label>

              <input
                name="state"
                value={subscriptionForm.state}
                onChange={handleSubscriptionChange}
                placeholder="Enter state"
                style={authInputStyle}
                required
              />

              <label>Pincode</label>

              <input
                name="pincode"
                type="text"
                value={subscriptionForm.pincode}
                onChange={handleSubscriptionChange}
                placeholder="Enter 6-digit pincode"
                maxLength={6}
                inputMode="numeric"
                style={authInputStyle}
                required
              />

              <label>Landmark (Optional)</label>

              <input
                name="landmark"
                value={subscriptionForm.landmark}
                onChange={handleSubscriptionChange}
                placeholder="Nearby landmark"
                style={authInputStyle}
              />

              <label>Food Preferences (Optional)</label>

              <textarea
                name="preferences"
                value={subscriptionForm.preferences}
                onChange={handleSubscriptionChange}
                placeholder="Example: Less spicy, no onion..."
                style={authInputStyle}
              />

              <button
                type="submit"
                disabled={subscriptionLoading}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: "#476b3b",
                  color: "#fff",
                  border: "none",
                  borderRadius: "7px",
                  fontWeight: "bold",
                  cursor: subscriptionLoading ? "not-allowed" : "pointer",
                  marginTop: "10px"
                }}
              >
                {subscriptionLoading
                  ? "Submitting..."
                  : "Confirm Subscription"}
              </button>

            </form>

          </div>

        </div>

      )}

      {/* LOGIN / REGISTRATION MODAL */}
      {authOpen && (

        <div
          onClick={() => setAuthOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1200,
            padding: "15px",
            overflowY: "auto"
          }}
        >

          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "430px",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "30px",
              borderRadius: "15px",
              position: "relative",
              boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
              boxSizing: "border-box"
            }}
          >

            <button
              type="button"
              onClick={() => setAuthOpen(false)}
              style={{
                position: "absolute",
                right: "15px",
                top: "12px",
                border: "none",
                background: "transparent",
                fontSize: "25px",
                cursor: "pointer"
              }}
            >
              ×
            </button>

            <h2 style={{ marginBottom: "8px", color: "#29452b" }}>
              {authMode === "login"
                ? "Welcome Back!"
                : "Create Your Account"}
            </h2>

            <p style={{ marginBottom: "22px", color: "#777" }}>
              {authMode === "login"
                ? "Login to continue with SmartTiffin."
                : "Register to enjoy fresh homemade meals."}
            </p>

            {/* ROLE SELECTION BUTTONS */}
            {authMode === "login" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                  marginBottom: "22px"
                }}
              >
                {roleOptions.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => setSelectedRole(item.role)}
                    style={{
                      padding: "13px 7px",
                      borderRadius: "8px",
                      border:
                        selectedRole === item.role
                          ? "2px solid #476b3b"
                          : "1px solid #ddd",
                      background:
                        selectedRole === item.role
                          ? "#edf4e9"
                          : "#fff",
                      color: "#29452b",
                      fontWeight: "600",
                      cursor: "pointer",
                      fontSize: "13px"
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleAuthSubmit}>

              {authMode === "register" && (
                <>

                  <label style={{ display: "block", marginBottom: "6px" }}>
                    Full Name
                  </label>

                  <input
                    name="fullName"
                    value={authForm.fullName}
                    onChange={handleFormChange}
                    placeholder="Enter your full name"
                    required
                    style={authInputStyle}
                  />

                  <label style={{ display: "block", marginBottom: "6px" }}>
                    Phone Number
                  </label>

                  <input
                    name="phone"
                    type="tel"
                    value={authForm.phone}
                    onChange={handleFormChange}
                    placeholder="Enter your phone number"
                    style={authInputStyle}
                  />

                </>
              )}

              <label style={{ display: "block", marginBottom: "6px" }}>
                Email Address
              </label>

              <input
                name="email"
                type="email"
                value={authForm.email}
                onChange={handleFormChange}
                placeholder="Enter your email"
                required
                style={authInputStyle}
              />

              <label style={{ display: "block", marginBottom: "6px" }}>
                Password
              </label>

              <input
                name="password"
                type="password"
                value={authForm.password}
                onChange={handleFormChange}
                placeholder="Enter your password"
                required
                minLength={authMode === "register" ? 8 : 1}
                style={authInputStyle}
              />

              <button
                type="submit"
                disabled={authLoading}
                style={{
                  width: "100%",
                  padding: "13px",
                  marginTop: "12px",
                  background: "#476b3b",
                  color: "white",
                  border: "none",
                  borderRadius: "7px",
                  cursor: authLoading ? "not-allowed" : "pointer",
                  fontWeight: "600"
                }}
              >
                {authLoading
                  ? "Please wait..."
                  : authMode === "login"
                    ? `Login as ${selectedRole.replace("_", " ")}`
                    : "Create Account"}
              </button>

            </form>

            <p
              style={{
                textAlign: "center",
                marginTop: "20px",
                color: "#666"
              }}
            >
              {authMode === "login"
                ? "Don't have an account? "
                : "Already have an account? "}

              <button
                type="button"
                onClick={() => {
                  if (authMode === "login") {
                    setAuthMode("register");
                    setSelectedRole("CUSTOMER");
                  } else {
                    setAuthMode("login");
                  }
                }}
                style={{
                  border: "none",
                  background: "none",
                  color: "#476b3b",
                  fontWeight: "bold",
                  cursor: "pointer"
                }}
              >
                {authMode === "login" ? "Register" : "Login"}
              </button>

            </p>

          </div>

        </div>

      )}

      {/* NOTIFICATION */}
      {message && (

        <div className="toast">
          {message}

          <button onClick={() => setMessage("")}>
            ×
          </button>

        </div>

      )}

    </div>
  );
}

export default App;