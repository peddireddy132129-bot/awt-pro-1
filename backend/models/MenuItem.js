import mongoose from "mongoose";

export const MENU_CATEGORIES = ["Starters", "Main Course", "Beverages", "Desserts"];

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Dish name is required"],
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 240,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be positive"],
    },
    category: {
      type: String,
      required: true,
      enum: MENU_CATEGORIES,
    },
    isVeg: {
      type: Boolean,
      default: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    prepTime: {
      type: String,
      default: "15 mins",
      trim: true,
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 1,
      max: 5,
    },
    emoji: {
      type: String,
      default: "🍽️",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

export const MenuItem = mongoose.model("MenuItem", menuItemSchema);
