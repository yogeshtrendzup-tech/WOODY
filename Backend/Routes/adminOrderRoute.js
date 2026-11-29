import express from "express";

import {
    getAllOrders,
    getSingleOrder,
    updateOrderStatus,
    updatePaymentStatus,
    getOrderStats
} from "../Controllers/adminOrderController.js";

import authAdmin from "../Middlewares/authMiddleware.js";

const adminOrderRouter = express.Router();

// Get Order Statistics
adminOrderRouter.get("/stats", authAdmin, getOrderStats);

// Get All Orders
adminOrderRouter.get("/list", authAdmin, getAllOrders);

// Get Single Order
adminOrderRouter.get("/:orderId", authAdmin, getSingleOrder);

// Update Order Status
adminOrderRouter.put(
    "/update-status/:orderId",
    authAdmin,
    updateOrderStatus
);

// Update Payment Status
adminOrderRouter.put(
    "/update-payment/:orderId",
    authAdmin,
    updatePaymentStatus
);

export default adminOrderRouter;