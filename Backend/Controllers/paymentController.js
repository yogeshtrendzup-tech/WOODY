import mongoose from "mongoose";

import razorpayInstance from "../config/razorpay.js";
import Order from "../Models/orderModel.js";
import Cart from "../Models/cartModel.js";
import Product from "../Models/productModel.js";

import crypto from "crypto" ;

// ======================================
// CREATE RAZORPAY ORDER
// ======================================

const createRazorpayOrder = async (req, res) => {
    try {
        const userId = req.userId;

        const { shippingAddress } = req.body;

        // Validate Shipping Address
        const requiredFields = [
            "name",
            "phone",
            "address",
            "city",
            "state",
            "pincode"
        ];

        if (
            !shippingAddress ||
            requiredFields.some(
                (field) => !shippingAddress[field]?.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Complete shipping address is required"
            });
        }

        // Get User Cart
        const cart = await Cart.findOne({
            user: userId
        });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty"
            });
        }

        let subtotal = 0;
        const orderItems = [];

        // Validate Products and Stock
        for (const item of cart.items) {

            const product = await Product.findById(
                item.product
            );

            if (!product || product.status !== "Active") {
                return res.status(400).json({
                    success: false,
                    message: "One or more products are unavailable"
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `${product.name} has insufficient stock`
                });
            }

            subtotal += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.image,
                price: product.price,
                quantity: item.quantity
            });
        }

        // Calculate Total
        const shippingFee = 100;
        const totalAmount = subtotal + shippingFee;

        // Create Razorpay Order
        const razorpayOrder = await razorpayInstance.orders.create({
            amount: Math.round(totalAmount * 100),
            currency: "INR",
            receipt: `woody_${new mongoose.Types.ObjectId()}`,
            notes: {
                userId: userId.toString()
            }
        });

        // Save Order in MongoDB
        const order = await Order.create({
            user: userId,
            items: orderItems,
            shippingAddress,
            paymentMethod: "Online",
            paymentStatus: "Pending",
            razorpayOrderId: razorpayOrder.id,
            subtotal,
            shippingFee,
            totalAmount,
            orderStatus: "Pending"
        });

        return res.status(201).json({
            success: true,
            message: "Razorpay order created successfully",

            key: process.env.RAZORPAY_KEY_ID,

            order: {
                _id: order._id,
                razorpayOrderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                totalAmount: order.totalAmount
            }
        });

    } catch (error) {

        console.log("Razorpay Order Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================
// VERIFY RAZORPAY PAYMENT
// ======================================

// ======================================
// VERIFY RAZORPAY PAYMENT
// ======================================

const verifyRazorpayPayment = async (req, res) => {
    let session;

    try {
        const userId = req.userId;

        const {
            orderId,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        // Validate Fields
        if (
            !orderId ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification details are required"
            });
        }

        // Find User Order
        const order = await Order.findOne({
            _id: orderId,
            user: userId,
            razorpayOrderId: razorpay_order_id,
            paymentMethod: "Online"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        // Prevent Duplicate Verification
        if (order.paymentStatus === "Paid") {
            return res.status(200).json({
                success: true,
                message: "Payment already verified",
                order
            });
        }

        if (order.paymentStatus !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "Order payment is not pending"
            });
        }

        // Generate Expected Signature
        const generatedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(
                `${razorpay_order_id}|${razorpay_payment_id}`
            )
            .digest("hex");

        // Verify Signature
        const signatureBuffer = Buffer.from(
            generatedSignature,
            "hex"
        );

        const receivedSignatureBuffer = Buffer.from(
            razorpay_signature,
            "hex"
        );

        if (
            signatureBuffer.length !== receivedSignatureBuffer.length ||
            !crypto.timingSafeEqual(
                signatureBuffer,
                receivedSignatureBuffer
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        // Fetch Payment Details From Razorpay
        const payment = await razorpayInstance.payments.fetch(
            razorpay_payment_id
        );

        if (
            payment.order_id !== razorpay_order_id ||
            payment.currency !== "INR" ||
            payment.amount !== Math.round(order.totalAmount * 100) ||
            payment.status !== "captured"
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment is not successfully captured"
            });
        }

        // ======================================
        // UPDATE STOCK, CART AND ORDER
        // ======================================

        session = await mongoose.startSession();

        let updatedOrder;
        let alreadyVerified = false;

        await session.withTransaction(async () => {

            // Fetch Latest Order
            const currentOrder = await Order.findOne({
                _id: orderId,
                user: userId,
                razorpayOrderId: razorpay_order_id
            }).session(session);

            if (!currentOrder) {
                throw new Error("Order not found");
            }

            // Prevent Duplicate Stock Reduction
            if (currentOrder.paymentStatus === "Paid") {
                updatedOrder = currentOrder;
                alreadyVerified = true;
                return;
            }

            if (currentOrder.paymentStatus !== "Pending") {
                throw new Error("Order payment is not pending");
            }

            // Reduce Product Stock
            for (const item of currentOrder.items) {

                const result = await Product.updateOne(
                    {
                        _id: item.product,
                        stock: { $gte: item.quantity }
                    },
                    {
                        $inc: {
                            stock: -item.quantity
                        }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error(
                        `Insufficient stock for ${item.name}`
                    );
                }
            }

            // Clear Cart Only If It Still Matches The Order
            const cart = await Cart.findOne({
                user: userId
            }).session(session);

            if (cart) {

                const cartItems = cart.items
                    .map(item => ({
                        product: String(item.product),
                        quantity: item.quantity
                    }))
                    .sort((a, b) => a.product.localeCompare(b.product));

                const orderedItems = currentOrder.items
                    .map(item => ({
                        product: String(item.product),
                        quantity: item.quantity
                    }))
                    .sort((a, b) => a.product.localeCompare(b.product));

                const cartMatchesOrder =
                    JSON.stringify(cartItems) ===
                    JSON.stringify(orderedItems);

                if (cartMatchesOrder) {
                    cart.items = [];
                    await cart.save({ session });
                }
            }

            // Update Order
            currentOrder.razorpayPaymentId = razorpay_payment_id;
            currentOrder.razorpaySignature = razorpay_signature;

            currentOrder.paymentStatus = "Paid";
            currentOrder.orderStatus = "Confirmed";

            await currentOrder.save({ session });

            updatedOrder = currentOrder;
        });

        return res.status(200).json({
            success: true,
            message: alreadyVerified
                ? "Payment already verified"
                : "Payment verified successfully",

            order: updatedOrder
        });

    } catch (error) {

        console.log("Payment Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

export { createRazorpayOrder , verifyRazorpayPayment };