import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { api, clearSession, getStoredSession, saveSession } from "./api/client.js";
import { envConfig } from "./config/env.js";

const AuthView = lazy(() => import("./components/AuthView.jsx"));
const OverviewView = lazy(() => import("./components/OverviewView.jsx"));
const MenuView = lazy(() => import("./components/MenuView.jsx"));
const OrdersView = lazy(() => import("./components/OrdersView.jsx"));
const EnvInfoView = lazy(() => import("./components/EnvInfoView.jsx"));
const AddDishModal = lazy(() => import("./components/AddDishModal.jsx"));

export default function App() {
  const initialSession = getStoredSession();
  const [user, setUser] = useState(initialSession.user);
  const [showAuth, setShowAuth] = useState(!initialSession.token);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [menuItems, setMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [orders, setOrders] = useState([]);
  const [category, setCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [bannerError, setBannerError] = useState("");

  async function loadMenu() {
    setLoadingMenu(true);
    setBannerError("");
    try {
      const data = await api.getMenu();
      setMenuItems(data.items || []);
    } catch (err) {
      setBannerError(err.message);
    } finally {
      setLoadingMenu(false);
    }
  }

  async function loadOrders() {
    try {
      const data = await api.getOrders();
      setOrders(data.orders || []);
    } catch {
      // Ignore if backend not yet reachable
    }
  }

  useEffect(() => {
    if (!showAuth) {
      loadMenu();
      loadOrders();
    }
  }, [showAuth]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (vegOnly && !item.isVeg) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !item.name.toLowerCase().includes(q) &&
          !item.description.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [menuItems, category, vegOnly, search]);

  const cartSummary = useMemo(() => {
    const entries = Object.values(cart);
    return {
      count: entries.reduce((sum, e) => sum + e.quantity, 0),
      total: entries.reduce((sum, e) => sum + e.item.price * e.quantity, 0),
    };
  }, [cart]);

  function handleAuthSuccess(token, loggedInUser) {
    saveSession(token, loggedInUser);
    setUser(loggedInUser);
    setShowAuth(false);
  }

  function handleLogout() {
    clearSession();
    setUser(null);
    setShowAuth(true);
  }

  function handleAddToCart(dish) {
    setCart((prev) => ({
      ...prev,
      [dish._id]: { item: dish, quantity: (prev[dish._id]?.quantity || 0) + 1 },
    }));
  }

  function handleUpdateQty(dishId, nextQty) {
    setCart((prev) => {
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[dishId];
        return copy;
      }
      return { ...prev, [dishId]: { ...prev[dishId], quantity: nextQty } };
    });
  }

  function handleOpenAddModal() {
    if (!user) {
      setBannerError("Please sign in to add or edit menu dishes.");
      setShowAuth(true);
      return;
    }
    setShowAddModal(true);
  }

  async function handleCreateDish(payload) {
    const data = await api.addMenuItem(payload);
    setMenuItems((prev) => [data.item, ...prev]);
  }

  async function handleToggleAvailability(dish) {
    try {
      const data = await api.updateMenuItem(dish._id, { isAvailable: !dish.isAvailable });
      setMenuItems((prev) => prev.map((item) => (item._id === dish._id ? data.item : item)));
    } catch (err) {
      setBannerError(err.message);
    }
  }

  async function handleDeleteDish(id) {
    try {
      await api.deleteMenuItem(id);
      setMenuItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setBannerError(err.message);
    }
  }

  async function handlePlaceOrder(payload) {
    const data = await api.placeOrder(payload);
    setOrders((prev) => [data.order, ...prev]);
    setCart({});
  }

  async function handleUpdateOrderStatus(orderId, status) {
    const data = await api.updateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
  }

  if (showAuth) {
    return (
      <Suspense fallback={<div className="loader-box">Loading {envConfig.appName}...</div>}>
        <AuthView
          onAuthSuccess={handleAuthSuccess}
          onGuestBrowse={() => setShowAuth(false)}
        />
      </Suspense>
    );
  }

  const pageMeta = {
    overview: { title: "Dashboard", subtitle: "Here's your live restaurant menu overview" },
    menu: { title: "Food Menu", subtitle: "Browse dishes, filter by category, and add to cart" },
    orders: { title: "Cart & Orders", subtitle: "Review your order and track live kitchen status" },
    env: { title: "Environment & Build", subtitle: "Practical 13 environment & bundle diagnostics" },
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon" style={{ width: 38, height: 38 }}>
            <UtensilsCrossed size={18} />
          </div>
          <div>
            <div className="sidebar-brand-title">{envConfig.appName}</div>
            <div className="sidebar-brand-sub">Order • Taste • Enjoy</div>
          </div>
        </div>

        <nav className="nav-list">
          <button
            type="button"
            className={`nav-item ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("overview");
              setSidebarOpen(false);
            }}
          >
            <span className="nav-item-left">
              <LayoutDashboard size={18} /> Overview
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "menu" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("menu");
              setSidebarOpen(false);
            }}
          >
            <span className="nav-item-left">
              <BookOpen size={18} /> Food Menu
            </span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("orders");
              setSidebarOpen(false);
            }}
          >
            <span className="nav-item-left">
              <ShoppingBag size={18} /> Cart &amp; Orders
            </span>
            {cartSummary.count > 0 && <span className="badge-count">{cartSummary.count}</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "env" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("env");
              setSidebarOpen(false);
            }}
          >
            <span className="nav-item-left">
              <Settings size={18} /> App Config
            </span>
          </button>
        </nav>

        <div className="sidebar-quote">
          Fresh ingredients,
          <br />
          <strong>Great meals daily!</strong>
        </div>

        <button
          type="button"
          className="nav-item"
          onClick={user ? handleLogout : () => setShowAuth(true)}
        >
          <span className="nav-item-left">
            {user ? <LogOut size={18} /> : <LogIn size={18} />}
            {user ? "Logout" : "Sign In"}
          </span>
        </button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={20} />
            </button>
            <div>
              <h1>{pageMeta[activeTab].title}</h1>
              <p>{pageMeta[activeTab].subtitle}</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="user-chip">Welcome, {user ? user.name : "Guest"}</div>
          </div>
        </header>

        {bannerError && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            {bannerError}
          </div>
        )}

        <Suspense fallback={<div className="card loader-box">Loading view...</div>}>
          {activeTab === "overview" && (
            <OverviewView
              menuItems={menuItems}
              cartCount={cartSummary.count}
              cartTotal={cartSummary.total}
              onNavigateMenu={() => setActiveTab("menu")}
              onOpenAddModal={handleOpenAddModal}
            />
          )}

          {activeTab === "menu" && (
            <MenuView
              items={filteredMenu}
              loading={loadingMenu}
              category={category}
              setCategory={setCategory}
              vegOnly={vegOnly}
              setVegOnly={setVegOnly}
              search={search}
              setSearch={setSearch}
              cart={cart}
              onAddToCart={handleAddToCart}
              onUpdateQty={handleUpdateQty}
              isAuthenticated={Boolean(user)}
              onToggleAvailability={handleToggleAvailability}
              onDeleteItem={handleDeleteDish}
              onOpenAddModal={handleOpenAddModal}
            />
          )}

          {activeTab === "orders" && (
            <OrdersView
              cart={cart}
              cartTotal={cartSummary.total}
              orders={orders}
              user={user}
              onUpdateQty={handleUpdateQty}
              onPlaceOrder={handlePlaceOrder}
              onUpdateStatus={handleUpdateOrderStatus}
            />
          )}

          {activeTab === "env" && <EnvInfoView />}
        </Suspense>

        {showAddModal && (
          <Suspense fallback={null}>
            <AddDishModal
              onClose={() => setShowAddModal(false)}
              onCreate={handleCreateDish}
            />
          </Suspense>
        )}
      </main>
    </div>
  );
}
