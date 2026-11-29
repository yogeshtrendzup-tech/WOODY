import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {

    const [wishlist, setWishlist] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("woody-wishlist")
            ) || [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(
            "woody-wishlist",
            JSON.stringify(wishlist)
        );
    }, [wishlist]);

    const addToWishlist = (product) => {
        setWishlist((prev) => {
            const exists = prev.some(
                (item) => item._id === product._id
            );

            if (exists) return prev;

            return [...prev, product];
        });
    };

    const removeFromWishlist = (productId) => {
        setWishlist((prev) =>
            prev.filter((item) => item._id !== productId)
        );
    };

    const isInWishlist = (productId) => {
        return wishlist.some(
            (item) => item._id === productId
        );
    };

    const clearWishlist = () => {
        setWishlist([]);
    };

    return (
        <WishlistContext.Provider
            value={{
                wishlist,
                wishlistCount: wishlist.length,
                addToWishlist,
                removeFromWishlist,
                isInWishlist,
                clearWishlist,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => {
    const context = useContext(WishlistContext);

    if (!context) {
        throw new Error(
            "useWishlist must be used inside WishlistProvider"
        );
    }

    return context;
};