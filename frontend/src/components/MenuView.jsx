import { Clock, Plus, Search, Star, Trash2 } from "lucide-react";

const CATEGORIES = ["All", "Starters", "Main Course", "Beverages", "Desserts"];

export default function MenuView({
  items,
  loading,
  category,
  setCategory,
  vegOnly,
  setVegOnly,
  search,
  setSearch,
  cart,
  onAddToCart,
  onUpdateQty,
  isAuthenticated,
  onToggleAvailability,
  onDeleteItem,
  onOpenAddModal,
}) {
  return (
    <div>
      <div className="filters-bar">
        <div className="category-tabs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tab-btn ${category === cat ? "active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            className={`tab-btn ${vegOnly ? "active" : ""}`}
            onClick={() => setVegOnly(!vegOnly)}
            style={vegOnly ? { background: "#10b981", borderColor: "#10b981" } : undefined}
          >
            Veg Only
          </button>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div className="input-wrap" style={{ width: 220 }}>
            <Search size={15} />
            <input
              className="input with-icon"
              type="text"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={onOpenAddModal}>
            <Plus size={16} /> Add Dish
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card loader-box">Loading menu from MongoDB Atlas...</div>
      ) : items.length === 0 ? (
        <div className="card loader-box">No dishes match your current filters.</div>
      ) : (
        <div className="menu-grid">
          {items.map((dish) => {
            const qty = cart[dish._id]?.quantity || 0;
            return (
              <div className={`dish-card ${!dish.isAvailable ? "unavailable" : ""}`} key={dish._id}>
                <div>
                  <div className="dish-top">
                    <div className="dish-emoji">{dish.emoji || "🍽️"}</div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span className={`veg-badge ${dish.isVeg ? "veg" : "nonveg"}`}>
                        ● {dish.isVeg ? "Veg" : "Non-Veg"}
                      </span>
                      {isAuthenticated && (
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          title="Delete dish"
                          onClick={() => onDeleteItem(dish._id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="dish-name">{dish.name}</h3>
                  <p className="dish-desc">{dish.description}</p>

                  <div className="dish-meta">
                    <span>{dish.category}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Clock size={13} /> {dish.prepTime}
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" /> {dish.rating || 4.5}
                    </span>
                  </div>
                </div>

                <div className="dish-footer">
                  <div>
                    <div className="dish-price">₹{dish.price}</div>
                    {isAuthenticated && (
                      <button
                        type="button"
                        className="link-btn"
                        style={{ fontSize: "0.75rem", marginTop: 2 }}
                        onClick={() => onToggleAvailability(dish)}
                      >
                        {dish.isAvailable ? "Mark Sold Out" : "Mark Available"}
                      </button>
                    )}
                  </div>

                  {!dish.isAvailable ? (
                    <span className="status-pill" style={{ background: "#f1f5f9", color: "#64748b" }}>
                      Sold Out
                    </span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onAddToCart(dish)}
                    >
                      Add
                    </button>
                  ) : (
                    <div className="qty-control">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(dish._id, qty - 1)}
                      >
                        -
                      </button>
                      <strong style={{ minWidth: 18, textAlign: "center" }}>{qty}</strong>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(dish._id, qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
