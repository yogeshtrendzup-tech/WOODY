import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import adminRouter from "./Routes/adminRoute.js";
import productRouter from "./Routes/productRoute.js";
import categoryRouter from "./Routes/categoryRoute.js";
import userRouter from "./Routes/userRoute.js";
import cartRouter from "./Routes/cartRoute.js";
import orderRouter from "./Routes/orderRoute.js";
import adminOrderRouter from "./Routes/adminOrderRoute.js";
import paymentRouter from "./Routes/paymentRoute.js";
import enquiryRouter from "./Routes/enquiryRoute.js";


dotenv.config();

const app = express();

app.use(express.json());

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    credentials: true
}));

// Database connection
connectDB();

// API Routes
app.use("/api/admin", adminRouter);
app.use("/api/product", productRouter);
app.use("/api/category", categoryRouter);
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/admin/order", adminOrderRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/enquiry", enquiryRouter);

// Test route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "WOODY Backend API is Running"
    });
});

const PORT = process.env.PORT || 8000;



app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});