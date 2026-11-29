import express from "express";

import {
    placeOrder,
    getUserOrders,
    getSingleOrder,
    cancelOrder
} from "../Controllers/orderController.js";

import userAuth from "../Middlewares/userAuthMiddleware.js";

const orderRouter = express.Router();

// Place New Order
orderRouter.post("/place", userAuth, placeOrder);

// Get All User Orders
orderRouter.get("/my-orders", userAuth, getUserOrders);

// Get Single Order Details
orderRouter.get("/:orderId", userAuth, getSingleOrder);

// Cancel Order
orderRouter.put("/cancel/:orderId", userAuth, cancelOrder);

export default orderRouter;