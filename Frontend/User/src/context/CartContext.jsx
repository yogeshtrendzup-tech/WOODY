import React, {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

export const CartContext = createContext();

const BACKEND_URL =
    (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

export const CartProvider = ({ children }) => {

    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Get Authentication Token
    const getToken = () => {
        return localStorage.getItem("woody-token");
    };

    // Common API Request
    const apiRequest = async (endpoint, options = {}) => {

        const token = getToken();

        if (!token) {
            throw new Error("Please login to access your cart");
        }

        const response = await fetch(
            `${BACKEND_URL}/api/cart${endpoint}`,
            {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    ...options.headers
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Something went wrong");
        }

        return data;
    };

    // Normalize Backend Cart Data
    const normalizeCart = (cart) => {

        if (!cart || !cart.items) {
            return [];
        }

        return cart.items
            .filter(item => item.product)
            .map(item => ({
                ...item.product,
                quantity: item.quantity,
                cartItemId: item._id
            }));
    };

    // ======================================
    // 1. GET USER CART
    // ======================================

    const getCart = async () => {

        try {
            setLoading(true);
            setError("");

            const data = await apiRequest("/list");

            const items = normalizeCart(data.cart);

            setCartItems(items);

            return items;

        } catch (error) {

            setError(error.message);

            setCartItems([]);

            throw error;

        } finally {
            setLoading(false);
        }
    };

    // ======================================
    // 2. ADD PRODUCT TO CART
    // ======================================

    const addToCart = async (productId, quantity = 1) => {

        try {

            const data = await apiRequest("/add", {
                method: "POST",
                body: JSON.stringify({
                    productId,
                    quantity
                })
            });

            setCartItems(normalizeCart(data.cart));

            return data;

        } catch (error) {

            setError(error.message);
            throw error;
        }
    };

    // ======================================
    // 3. UPDATE CART QUANTITY
    // ======================================

    const updateQuantity = async (productId, quantity) => {

        try {

            if (quantity < 1) {
                throw new Error("Quantity must be at least 1");
            }

            const data = await apiRequest("/update", {
                method: "PUT",
                body: JSON.stringify({
                    productId,
                    quantity
                })
            });

            setCartItems(normalizeCart(data.cart));

            return data;

        } catch (error) {

            setError(error.message);
            throw error;
        }
    };

    // ======================================
    // 4. REMOVE PRODUCT FROM CART
    // ======================================

    const removeFromCart = async (productId) => {

        try {

            const data = await apiRequest("/remove", {
                method: "DELETE",
                body: JSON.stringify({
                    productId
                })
            });

            setCartItems(normalizeCart(data.cart));

            return data;

        } catch (error) {

            setError(error.message);
            throw error;
        }
    };

    // ======================================
    // 5. CLEAR LOCAL CART STATE
    // ======================================

    const clearCart = () => {
        setCartItems([]);
    };

    // ======================================
    // CART CALCULATIONS
    // ======================================

    const cartCount = cartItems.reduce(
        (total, item) => total + Number(item.quantity),
        0
    );

    const subtotal = cartItems.reduce(
        (total, item) =>
            total + Number(item.price) * Number(item.quantity),
        0
    );

    // Fetch Cart When User Logs In
    useEffect(() => {

        const token = getToken();

        if (token) {
            getCart().catch(error => {
                console.error("Cart Fetch Error:", error.message);
            });
        } else {
            setCartItems([]);
        }

    }, []);

    const contextValue = {
        cartItems,
        cartCount,
        subtotal,
        loading,
        error,

        getCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
    };

    return (
        <CartContext.Provider value={contextValue}>
            {children}
        </CartContext.Provider>
    );
};

// Custom Hook
export const useCart = () => {

    const context = useContext(CartContext);

    if (!context) {
        throw new Error(
            "useCart must be used inside CartProvider"
        );
    }

    return context;
};