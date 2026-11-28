import express from "express";
import { MenuItem, MENU_CATEGORIES } from "../models/MenuItem.js";
import { requireAuth } from "../middleware/auth.js";
import { ensureSeedMenu } from "../data/seedMenu.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    await ensureSeedMenu();

    const { category, veg, search, available } = req.query;
    const filter = {};

    if (category && category !== "All" && MENU_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (veg === "true") {
      filter.isVeg = true;
    }
    if (available === "true") {
      filter.isAvailable = true;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const items = await MenuItem.find(filter).sort({ createdAt: -1 });
    return res.json({ items, categories: MENU_CATEGORIES });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch menu items." });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, description, price, category, isVeg, isAvailable, prepTime, emoji } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ message: "Name, description, price, and category are required." });
    }

    const item = await MenuItem.create({
      name,
      description,
      price: Number(price),
      category,
      isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      prepTime: prepTime || "15 mins",
      emoji: emoji || "🍽️",
      createdBy: req.user._id,
    });

    return res.status(201).json({ item });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to create menu item." });
  }
});

router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const allowedFields = ["name", "description", "price", "category", "isVeg", "isAvailable", "prepTime", "emoji"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = field === "price" ? Number(req.body[field]) : req.body[field];
      }
    }

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ message: "Menu item not found." });
    }
    return res.json({ item });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to update menu item." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Menu item not found." });
    }
    return res.json({ message: "Menu item deleted.", id: req.params.id });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Failed to delete menu item." });
  }
});

export default router;
