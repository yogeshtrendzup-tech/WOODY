import mongoose from "mongoose";

import Order from "../Models/orderModel.js";
import Cart from "../Models/cartModel.js";
import Product from "../Models/productModel.js";

// ======================================
// 1. PLACE ORDER
// ======================================

const placeOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const userId = req.userId;

        const {
            shippingAddress,
            paymentMethod = "COD"
        } = req.body;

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

        // Validate Payment Method
        if (!["COD", "Online"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        let createdOrder;

        await session.withTransaction(async () => {

            // Get User Cart
            const cart = await Cart.findOne({
                user: userId
            }).session(session);

            if (!cart || cart.items.length === 0) {
                throw new Error("Your cart is empty");
            }

            let subtotal = 0;
            const orderItems = [];

            // Validate Products and Stock
            for (const item of cart.items) {

                const product = await Product.findById(
                    item.product
                ).session(session);

                if (!product || product.status !== "Active") {
                    throw new Error(
                        "One or more products are unavailable"
                    );
                }

                if (product.stock < item.quantity) {
                    throw new Error(
                        `${product.name} has insufficient stock`
                    );
                }

                const itemTotal = product.price * item.quantity;

                subtotal += itemTotal;

                orderItems.push({
                    product: product._id,
                    name: product.name,
                    image: product.image,
                    price: product.price,
                    quantity: item.quantity
                });
            }

            // Calculate Shipping
            const shippingFee = 100;

            const totalAmount = subtotal + shippingFee;

            // Create Order
            const orders = await Order.create(
                [
                    {
                        user: userId,
                        items: orderItems,
                        shippingAddress,
                        paymentMethod,
                        paymentStatus: "Pending",
                        subtotal,
                        shippingFee,
                        totalAmount,
                        orderStatus: "Pending"
                    }
                ],
                { session }
            );

            createdOrder = orders[0];

            // Reduce Product Stock
            for (const item of cart.items) {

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
                        "Product stock changed. Please try again."
                    );
                }
            }

            // Clear Cart
            cart.items = [];

            await cart.save({ session });
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order: createdOrder
        });

    } catch (error) {

        return res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {
        await session.endSession();
    }
};


// ======================================
// 2. GET USER ORDERS
// ======================================

const getUserOrders = async (req, res) => {
    try {
        const userId = req.userId;

        const orders = await Order.find({
            user: userId
        })
            .populate("items.product", "name image price")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Orders fetched successfully",
            orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ======================================
// 3. GET SINGLE ORDER
// ======================================

const getSingleOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.userId;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: userId
        }).populate("items.product", "name image price");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order details fetched successfully",
            order
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ======================================
// 4. CANCEL ORDER
// ======================================

const cancelOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { orderId } = req.params;
        const userId = req.userId;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        let cancelledOrder;

        await session.withTransaction(async () => {

            const order = await Order.findOne({
                _id: orderId,
                user: userId
            }).session(session);

            if (!order) {
                throw new Error("Order not found");
            }

            if (
                !["Pending", "Confirmed"].includes(order.orderStatus)
            ) {
                throw new Error(
                    "This order cannot be cancelled"
                );
            }

            // Restore Product Stock
            for (const item of order.items) {

                await Product.updateOne(
                    { _id: item.product },
                    {
                        $inc: {
                            stock: item.quantity
                        }
                    },
                    { session }
                );
            }

            order.orderStatus = "Cancelled";

            await order.save({ session });

            cancelledOrder = order;
        });

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
            order: cancelledOrder
        });

    } catch (error) {

        return res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {
        await session.endSession();
    }
};


export {
    placeOrder,
    getUserOrders,
    getSingleOrder,
    cancelOrder
};