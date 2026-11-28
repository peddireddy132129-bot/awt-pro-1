import express from "express";
import { Order } from "../models/Order.js";
import { MenuItem } from "../models/MenuItem.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", optionalAuth, async (req, res) => {
  try {
    const query = req.user ? { $or: [{ user: req.user._id }, { user: null }] } : {};
    const orders = await Order.find(query).sort({ createdAt: -1 }).limit(25);
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to load orders." });
  }
});

router.post("/", optionalAuth, async (req, res) => {
  try {
    const { customerName, tableNumber, items } = req.body;
    if (!customerName || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Customer name and at least one menu item are required." });
    }

    const ids = items.map((entry) => entry.menuItem);
    const dbItems = await MenuItem.find({ _id: { $in: ids } });
    const dbMap = new Map(dbItems.map((doc) => [String(doc._id), doc]));

    const normalizedItems = [];
    let totalAmount = 0;

    for (const entry of items) {
      const dish = dbMap.get(String(entry.menuItem));
      if (!dish) {
        return res.status(400).json({ message: "One or more selected dishes do not exist." });
      }
      const quantity = Math.max(1, Number(entry.quantity) || 1);
      normalizedItems.push({
        menuItem: dish._id,
        name: dish.name,
        price: dish.price,
        quantity,
      });
      totalAmount += dish.price * quantity;
    }

    const order = await Order.create({
      customerName: customerName.trim(),
      tableNumber: tableNumber?.trim() || "Takeaway",
      items: normalizedItems,
      totalAmount,
      user: req.user?._id || null,
    });

    return res.status(201).json({ order });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to place order." });
  }
});

router.patch("/:id/status", requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }
    return res.json({ order });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to update order status." });
  }
});

export default router;
