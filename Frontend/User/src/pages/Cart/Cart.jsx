import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  X,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { toast } from "react-toastify";

import "./Cart.css";

const Cart = () => {
  const navigate = useNavigate();

  const {
    cartItems,
    cartCount,
    subtotal,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  const handleRemove = (id) => {
    removeFromCart(id);
    toast.info("Product removed from cart!");
  };

  const handleClearCart = () => {
    clearCart();
    toast.success("Cart cleared successfully!");
  };

  return (
    <div className="woody-cart-page">

      {/* CART HERO */}
      <section className="cart-hero">
        <span>YOUR SHOPPING BAG</span>

        <h1>Shopping Cart</h1>

        <p>
          Review your selected furniture and make your home beautiful.
        </p>

        <div className="cart-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Shopping Cart</span>
        </div>
      </section>

      <div className="cart-container">

        {cartItems.length === 0 ? (

          /* EMPTY CART */
          <div className="empty-cart">

            <div className="empty-cart-icon">
              <ShoppingBag size={48} strokeWidth={1.3} />
            </div>

            <h2>Your Cart is Empty</h2>

            <p>
              Looks like you haven't added anything to your cart yet.
              Discover our beautiful furniture collections.
            </p>

            <Link to="/collections" className="continue-shopping-btn">
              Explore Collections
              <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          /* CART CONTENT */
          <div className="cart-layout">

            {/* LEFT CART ITEMS */}
            <div className="cart-items-section">

              <div className="cart-section-header">
                <div>
                  <h2>Your Items</h2>
                  <p>{cartCount} items in your shopping bag</p>
                </div>

                <button
                  className="clear-cart-btn"
                  onClick={handleClearCart}
                >
                  <Trash2 size={16} />
                  Clear Cart
                </button>
              </div>

              <div className="cart-items-list">

                {cartItems.map((item) => (

                  <div className="cart-item" key={item._id}>

                    {/* PRODUCT IMAGE */}
                    <Link
                      to={`/product/${item._id}`}
                      className="cart-product-image"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    </Link>

                    {/* PRODUCT DETAILS */}
                    <div className="cart-product-details">

                      <span className="cart-product-category">
                        {item.category}
                      </span>

                      <Link
                        to={`/product/${item._id}`}
                        className="cart-product-name"
                      >
                        {item.name}
                      </Link>

                      <p className="cart-product-price">
                        {formatPrice(item.price)}
                      </p>

                      <div className="cart-item-bottom">

                        {/* QUANTITY */}
                        <div className="cart-quantity">

                          <button
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity - 1
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity + 1
                              )
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                        <button
                          className="cart-remove-btn"
                          onClick={() => handleRemove(item._id)}
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>

                      </div>

                    </div>

                    {/* ITEM TOTAL */}
                    <div className="cart-item-total">

                      <strong>
                        {formatPrice(item.price * item.quantity)}
                      </strong>

                      <button
                        className="cart-mobile-remove"
                        onClick={() => handleRemove(item._id)}
                        aria-label="Remove product"
                      >
                        <X size={18} />
                      </button>

                    </div>

                  </div>

                ))}

              </div>

              <Link
                to="/collections"
                className="back-to-shopping"
              >
                <ArrowLeft size={17} />
                Continue Shopping
              </Link>

            </div>

            {/* RIGHT ORDER SUMMARY */}
            <aside className="cart-summary">

              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal ({cartCount} items)</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <span className="shipping-note">
                  Calculated at checkout
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Estimated Total</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <p className="summary-note">
                Shipping charges, if applicable, will be calculated
                during checkout.
              </p>

              <button
                className="checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
                <ArrowRight size={19} />
              </button>

              <div className="cart-security">
                <ShoppingBag size={19} />

                <div>
                  <strong>Shopping with confidence</strong>
                  <p>Discover comfort with WOODY.</p>
                </div>
              </div>

            </aside>

          </div>

        )}

      </div>
    </div>
  );
};

export default Cart;