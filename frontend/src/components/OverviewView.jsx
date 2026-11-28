import { ChefHat, CheckCircle2, Flame, Plus, ShoppingBag, UtensilsCrossed } from "lucide-react";

const CATEGORY_COLORS = {
  Starters: "#4f46e5",
  "Main Course": "#10b981",
  Beverages: "#f59e0b",
  Desserts: "#8b5cf6",
};

export default function OverviewView({
  menuItems,
  cartCount,
  cartTotal,
  onNavigateMenu,
  onOpenAddModal,
}) {
  const totalDishes = menuItems.length;
  const vegDishes = menuItems.filter((item) => item.isVeg).length;
  const availableDishes = menuItems.filter((item) => item.isAvailable).length;

  const categories = ["Starters", "Main Course", "Beverages", "Desserts"];
  const breakdown = categories.map((cat) => {
    const count = menuItems.filter((i) => i.category === cat).length;
    const pct = totalDishes > 0 ? Math.round((count / totalDishes) * 100) : 0;
    return { name: cat, count, pct, color: CATEGORY_COLORS[cat] };
  });

  // Build SVG donut segments
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const popular = [...menuItems].sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5)).slice(0, 4);

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#6366f1" }}>
            <UtensilsCrossed size={22} />
          </div>
          <div>
            <div className="stat-label">Total Dishes</div>
            <div className="stat-value">{totalDishes}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#10b981" }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-label">Veg Options</div>
            <div className="stat-value">{vegDishes}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#3b82f6" }}>
            <Flame size={22} />
          </div>
          <div>
            <div className="stat-label">Available Now</div>
            <div className="stat-value">{availableDishes}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#f59e0b" }}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <div className="stat-label">Cart Total ({cartCount})</div>
            <div className="stat-value">₹{cartTotal}</div>
          </div>
        </div>
      </div>

      <div className="panel-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Menu Category Overview</h3>
          </div>
          <div className="donut-wrap">
            <svg width="164" height="164" viewBox="0 0 164 164">
              <circle
                cx="82"
                cy="82"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="24"
              />
              {totalDishes > 0 &&
                breakdown.map((seg) => {
                  const dash = (seg.count / totalDishes) * circumference;
                  const currentOffset = offset;
                  offset += dash;
                  if (dash === 0) return null;
                  return (
                    <circle
                      key={seg.name}
                      cx="82"
                      cy="82"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="24"
                      strokeDasharray={`${dash} ${circumference - dash}`}
                      strokeDashoffset={-currentOffset}
                      transform="rotate(-90 82 82)"
                    />
                  );
                })}
              <text x="82" y="78" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0f172a">
                {totalDishes}
              </text>
              <text x="82" y="96" textAnchor="middle" fontSize="11" fill="#64748b">
                Total Items
              </text>
            </svg>

            <div className="legend-list">
              {breakdown.map((seg) => (
                <div className="legend-row" key={seg.name}>
                  <span className="legend-label">
                    <span className="dot" style={{ background: seg.color }} />
                    {seg.name}
                  </span>
                  <strong>{seg.pct}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Chef&apos;s Popular Picks</h3>
            <button type="button" className="link-btn" onClick={onNavigateMenu}>
              View All →
            </button>
          </div>

          <div className="popular-list">
            {popular.map((dish) => (
              <div className="popular-item" key={dish._id}>
                <div className="popular-item-left">
                  <div className="emoji-badge">{dish.emoji || "🍽️"}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.94rem" }}>{dish.name}</div>
                    <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                      {dish.category} • {dish.prepTime}
                    </div>
                  </div>
                </div>
                <strong style={{ color: "#4f46e5" }}>₹{dish.price}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="tip-banner">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="emoji-badge" style={{ background: "#fef3c7", color: "#b45309" }}>
            <ChefHat size={20} />
          </div>
          <div>
            <strong>Fresh Kitchen Updates!</strong>
            <div style={{ fontSize: "0.86rem", color: "#64748b" }}>
              Add new seasonal dishes directly to MongoDB Atlas or explore the full interactive menu.
            </div>
          </div>
        </div>

        <button type="button" className="btn btn-primary" onClick={onOpenAddModal}>
          <Plus size={16} /> Add Dish
        </button>
      </div>
    </div>
  );
}
