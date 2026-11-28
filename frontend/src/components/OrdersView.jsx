import { useState } from "react";
import { ShoppingBag } from "lucide-react";

const STATUS_OPTIONS = ["Pending", "Preparing", "Ready", "Completed"];

export default function OrdersView({
  cart,
  cartTotal,
  orders,
  user,
  onUpdateQty,
  onPlaceOrder,
  onUpdateStatus,
}) {
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [tableNumber, setTableNumber] = useState("Table 4");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const cartItems = Object.values(cart);

  async function handleCheckout(e) {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setSubmitting(true);
    setFeedback("");
    try {
      await onPlaceOrder({
        customerName: customerName.trim() || "Guest",
        tableNumber,
        items: cartItems.map((entry) => ({
          menuItem: entry.item._id,
          quantity: entry.quantity,
        })),
      });
      setFeedback("Order placed successfully and saved to MongoDB!");
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="panel-grid">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <ShoppingBag size={18} /> Current Cart
          </h3>
          <strong>₹{cartTotal}</strong>
        </div>

        {feedback && <div className="alert alert-success">{feedback}</div>}

        {cartItems.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>
            Your cart is empty. Add dishes from the Food Menu tab to place an order.
          </p>
        ) : (
          <>
            <div className="popular-list" style={{ marginBottom: 18 }}>
              {cartItems.map(({ item, quantity }) => (
                <div className="popular-item" key={item._id}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                      ₹{item.price} × {quantity} = ₹{item.price * quantity}
                    </div>
                  </div>
                  <div className="qty-control">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onUpdateQty(item._id, quantity - 1)}
                    >
                      -
                    </button>
                    <strong>{quantity}</strong>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onUpdateQty(item._id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleCheckout}>
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  className="input"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
              <div className="form-group">
                <label>Table / Pickup</label>
                <input
                  className="input"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. Table 4 or Takeaway"
                />
              </div>
              <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
                {submitting ? "Placing Order..." : `Place Order (₹${cartTotal})`}
              </button>
            </form>
          </>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Orders</h3>
          <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{orders.length} orders</span>
        </div>

        {orders.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: "0.92rem" }}>No orders placed yet.</p>
        ) : (
          <div className="popular-list">
            {orders.map((order) => (
              <div className="popular-item" key={order._id} style={{ alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {order.customerName} • <span style={{ color: "#64748b" }}>{order.tableNumber}</span>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: 4 }}>
                    {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                  </div>
                  <div style={{ fontSize: "0.84rem", fontWeight: 700, marginTop: 6 }}>
                    Total: ₹{order.totalAmount}
                  </div>
                </div>

                {user ? (
                  <select
                    className="input"
                    style={{ width: "auto", padding: "6px 10px", fontSize: "0.82rem" }}
                    value={order.status}
                    onChange={(e) => onUpdateStatus(order._id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className={`status-pill ${order.status}`}>{order.status}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
