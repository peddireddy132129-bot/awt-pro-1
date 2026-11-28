import { useState } from "react";
import { X } from "lucide-react";

const CATEGORIES = ["Starters", "Main Course", "Beverages", "Desserts"];
const EMOJI_CHOICES = ["🍽️", "🍕", "🍔", "🍛", "🍝", "🥗", "🧀", "🍗", "🧋", "🍹", "🍰", "🍮"];

export default function AddDishModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Main Course",
    isVeg: true,
    prepTime: "15 mins",
    emoji: "🍛",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onCreate({ ...form, price: Number(form.price) });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <h3 className="card-title">Add New Menu Dish</h3>
          <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Dish Name</label>
            <input
              className="input"
              required
              placeholder="e.g. Paneer Butter Masala"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="input"
              rows={2}
              required
              placeholder="Short description of ingredients and flavor"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group">
              <label>Price (₹)</label>
              <input
                className="input"
                type="number"
                min="1"
                required
                placeholder="240"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group">
              <label>Prep Time</label>
              <input
                className="input"
                value={form.prepTime}
                onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Icon</label>
              <select
                className="input"
                value={form.emoji}
                onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              >
                {EMOJI_CHOICES.map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              id="veg-check"
              type="checkbox"
              checked={form.isVeg}
              onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
            />
            <label htmlFor="veg-check" style={{ margin: 0 }}>
              Vegetarian Dish
            </label>
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Dish to Menu"}
          </button>
        </form>
      </div>
    </div>
  );
}
