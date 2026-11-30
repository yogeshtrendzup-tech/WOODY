import React, { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../../context/CartContext";
import { MapPin, CreditCard, Truck, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import "./Checkout.css";

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const Checkout = () => {
    const navigate = useNavigate();

    const { cartItems, subtotal, clearCart } = useContext(CartContext);

    const shippingFee = 100;
    const totalAmount = subtotal + shippingFee;

    const [paymentMethod, setPaymentMethod] = useState("COD");

    const [shippingAddress, setShippingAddress] = useState({
        name: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: ""
    });

    const [loading, setLoading] = useState(false);
    const [razorpayReady, setRazorpayReady] = useState(false);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setShippingAddress((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Load Razorpay SDK (for online payment)
    useEffect(() => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => setRazorpayReady(true);
        document.body.appendChild(script);
        return () => {
            try { document.body.removeChild(script); } catch {}
        };
    }, []);

    const getToken = () => localStorage.getItem("woody-token");

    // Place COD order
    const placeCODOrder = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${BACKEND_URL}/api/order/place`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify({
                    shippingAddress,
                    paymentMethod: "COD",
                }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Order placed successfully!");
                clearCart();
                sessionStorage.removeItem("woody-checkout");
                navigate("/");
            } else {
                toast.error(data.message || "Failed to place order");
            }
        } catch (err) {
            toast.error("Server error. Please try again.");
            console.error("COD order error:", err);
        } finally {
            setLoading(false);
        }
    };

    // Online payment: create Razorpay order, open checkout, then verify
    const handleOnlinePayment = async () => {
        if (!razorpayReady) {
            toast.error("Payment gateway is loading. Please try again.");
            return;
        }

        setLoading(true);
        try {
            // 1. Create Razorpay order on backend
            const res = await fetch(`${BACKEND_URL}/api/payment/create-order`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify({ shippingAddress }),
            });

            const data = await res.json();

            if (!data.success) {
                toast.error(data.message || "Failed to create payment order");
                setLoading(false);
                return;
            }

            const { key, order: razorpayOrder, totalAmount: orderAmount } = data;

            // 2. Open Razorpay checkout popup
            const options = {
                key: key || process.env.RAZORPAY_KEY_ID,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                name: "WOODY",
                description: "Furniture Order Payment",
                order_id: razorpayOrder.razorpayOrderId,
                handler: async (response) => {
                    // 3. Verify payment with backend
                    try {
                        const verifyRes = await fetch(`${BACKEND_URL}/api/payment/verify`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${getToken()}`,
                            },
                            body: JSON.stringify({
                                orderId: razorpayOrder._id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            }),
                        });

                        const verifyData = await verifyRes.json();

                        if (verifyData.success) {
                            toast.success("Payment successful! Order placed.");
                            clearCart();
                            sessionStorage.removeItem("woody-checkout");
                            navigate("/");
                        } else {
                            toast.error(verifyData.message || "Payment verification failed");
                        }
                    } catch (err) {
                        toast.error("Server error during verification.");
                        console.error("Verify error:", err);
                    } finally {
                        setLoading(false);
                    }
                },
                prefill: {
                    name: shippingAddress.name,
                    phone: shippingAddress.phone,
                },
                theme: {
                    color: "#3b82f6"
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
            setLoading(false);
        } catch (err) {
            toast.error("Server error. Please try again.");
            console.error("Online payment error:", err);
            setLoading(false);
        }
    };

    // Handle Checkout
    const handleSubmit = (e) => {
        e.preventDefault();

        if (cartItems.length === 0) {
            alert("Your cart is empty");
            navigate("/collections");
            return;
        }

        const requiredFields = Object.values(shippingAddress);

        if (requiredFields.some((field) => !field.trim())) {
            alert("Please fill all shipping address fields");
            return;
        }

        if (!/^[0-9]{10}$/.test(shippingAddress.phone)) {
            alert("Please enter a valid 10-digit phone number");
            return;
        }

        if (!/^[0-9]{6}$/.test(shippingAddress.pincode)) {
            alert("Please enter a valid 6-digit pincode");
            return;
        }

        if (paymentMethod === "Online") {
            handleOnlinePayment();
        } else {
            placeCODOrder();
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="checkout-empty">
                <h2>Your cart is empty</h2>
                <p>Add some beautiful furniture before checkout.</p>

                <button onClick={() => navigate("/collections")}>
                    Explore Collections
                </button>
            </div>
        );
    }

    return (
        <div className="checkout-page">

            {/* Page Heading */}
            <div className="checkout-header">
                <span>WOODY / CHECKOUT</span>
                <h1>Complete Your Order</h1>
                <p>
                    Just a few details away from bringing comfort to your home.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="checkout-container">

                {/* LEFT SECTION */}
                <div className="checkout-left">

                    {/* Shipping Address */}
                    <div className="checkout-card">

                        <div className="checkout-section-heading">
                            <div className="checkout-icon">
                                <MapPin size={21} />
                            </div>

                            <div>
                                <h2>Shipping Address</h2>
                                <p>Where should we deliver your furniture?</p>
                            </div>
                        </div>

                        <div className="checkout-form-grid">

                            <div className="checkout-field full-width">
                                <label>Full Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={shippingAddress.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="checkout-field full-width">
                                <label>Phone Number *</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="Enter 10-digit mobile number"
                                    value={shippingAddress.phone}
                                    onChange={handleChange}
                                    maxLength="10"
                                    required
                                />
                            </div>

                            <div className="checkout-field full-width">
                                <label>Full Address *</label>
                                <textarea
                                    name="address"
                                    placeholder="House number, street, area..."
                                    value={shippingAddress.address}
                                    onChange={handleChange}
                                    rows="3"
                                    required
                                />
                            </div>

                            <div className="checkout-field">
                                <label>City *</label>
                                <input
                                    type="text"
                                    name="city"
                                    placeholder="Enter city"
                                    value={shippingAddress.city}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="checkout-field">
                                <label>State *</label>
                                <input
                                    type="text"
                                    name="state"
                                    placeholder="Enter state"
                                    value={shippingAddress.state}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="checkout-field full-width">
                                <label>Pincode *</label>
                                <input
                                    type="text"
                                    name="pincode"
                                    placeholder="Enter 6-digit pincode"
                                    value={shippingAddress.pincode}
                                    onChange={handleChange}
                                    maxLength="6"
                                    required
                                />
                            </div>

                        </div>
                    </div>

                    {/* Payment Method */}
                    <div className="checkout-card">

                        <div className="checkout-section-heading">
                            <div className="checkout-icon">
                                <CreditCard size={21} />
                            </div>

                            <div>
                                <h2>Payment Method</h2>
                                <p>Select your preferred payment option.</p>
                            </div>
                        </div>

                        <div className="payment-options">

                            <label
                                className={`payment-option ${
                                    paymentMethod === "COD" ? "selected" : ""
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="payment"
                                    value="COD"
                                    checked={paymentMethod === "COD"}
                                    onChange={() => setPaymentMethod("COD")}
                                />

                                <div className="payment-option-icon">
                                    <Truck size={22} />
                                </div>

                                <div className="payment-option-content">
                                    <h3>Cash on Delivery</h3>
                                    <p>Pay when your order arrives.</p>
                                </div>
                            </label>

                            <label
                                className={`payment-option ${
                                    paymentMethod === "Online" ? "selected" : ""
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="payment"
                                    value="Online"
                                    checked={paymentMethod === "Online"}
                                    onChange={() => setPaymentMethod("Online")}
                                />

                                <div className="payment-option-icon">
                                    <CreditCard size={22} />
                                </div>

                                <div className="payment-option-content">
                                    <h3>Online Payment</h3>
                                    <p>Pay securely using Razorpay.</p>
                                </div>
                            </label>

                        </div>
                    </div>

                </div>

                {/* RIGHT SECTION - ORDER SUMMARY */}
                <div className="checkout-right">

                    <div className="checkout-summary">

                        <h2>Order Summary</h2>

                        <div className="checkout-products">

                            {cartItems.map((item) => (
                                <div
                                    className="checkout-product"
                                    key={item._id}
                                >
                                    <div className="checkout-product-image">
                                        <img
                                            src={
                                                Array.isArray(item.image)
                                                    ? item.image[0]
                                                    : item.image
                                            }
                                            alt={item.name}
                                        />

                                        <span>{item.quantity}</span>
                                    </div>

                                    <div className="checkout-product-info">
                                        <h4>{item.name}</h4>
                                        <p>{item.category}</p>
                                    </div>

                                    <strong>
                                        ₹{(
                                            Number(item.price) * item.quantity
                                        ).toLocaleString("en-IN")}
                                    </strong>
                                </div>
                            ))}

                        </div>

                        <div className="checkout-price-details">

                            <div>
                                <span>Subtotal</span>
                                <span>
                                    ₹{subtotal.toLocaleString("en-IN")}
                                </span>
                            </div>

                            <div>
                                <span>Shipping Fee</span>
                                <span>
                                    ₹{shippingFee.toLocaleString("en-IN")}
                                </span>
                            </div>

                            <div className="checkout-total">
                                <span>Total Amount</span>
                                <strong>
                                    ₹{totalAmount.toLocaleString("en-IN")}
                                </strong>
                            </div>

                        </div>

                        <button
                            type="submit"
                            className="place-order-btn"
                            disabled={loading}
                        >
                            {loading ? "Please Wait..." : `Continue to ${paymentMethod === "Online" ? "Payment" : "Order"}`}
                        </button>

                        <div className="checkout-security">
                            <ShieldCheck size={18} />
                            <span>Secure checkout. Your information is protected.</span>
                        </div>

                    </div>

                    <div className="checkout-delivery-note">
                        <Truck size={22} />

                        <div>
                            <h4>Free Delivery Experience</h4>
                            <p>
                                Your furniture will be carefully packed and
                                delivered to your doorstep.
                            </p>
                        </div>
                    </div>

                </div>

            </form>
        </div>
    );
};

export default Checkout;
