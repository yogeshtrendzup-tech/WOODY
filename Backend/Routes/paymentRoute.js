import express from "express";
import { createRazorpayOrder, verifyRazorpayPayment ,  } from "../Controllers/paymentController.js";

import userAuth from "../Middlewares/userAuthMiddleware.js";

const paymentRouter = express.Router();

// Create Razorpay Order 
paymentRouter.post(
    "/create-order",
    userAuth,
    createRazorpayOrder
);

// Verify Razorpay Payment
paymentRouter.post(
    "/verify",
    userAuth,
    verifyRazorpayPayment
);

export default paymentRouter;