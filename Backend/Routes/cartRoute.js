import express from "express";

import {
    addToCart,
    getUserCart,
    updateCartQuantity,
    removeFromCart
} from "../Controllers/cartController.js";

import userAuth from "../Middlewares/userAuthMiddleware.js";

const cartRouter = express.Router();

// Add Product to Cart
cartRouter.post("/add", userAuth, addToCart);

// Get User Cart
cartRouter.get("/list", userAuth, getUserCart);

// Update Cart Quantity
cartRouter.put("/update", userAuth, updateCartQuantity);

// Remove Product from Cart
cartRouter.delete("/remove", userAuth, removeFromCart);

export default cartRouter;