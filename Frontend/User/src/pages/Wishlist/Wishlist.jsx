import React from "react";
import { Link } from "react-router-dom";

import {
  Heart,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShoppingCart,
  ArrowLeft,
} from "lucide-react";

import { useWishlist } from "../../context/WishlistContext";
import "./Wishlist.css";

const Wishlist = () => {
  const {
    wishlist,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

  return (
    <div className="wishlist-page">

      {/* ================= HERO ================= */}

      <section className="wishlist-hero">
        <div className="wishlist-hero-content">
          <span>YOUR PERSONAL COLLECTION</span>

          <h1>
            Your Wishlist, <br />
            <span>Your Inspiration.</span>
          </h1>

          <p>
            Keep the pieces you love close. Your favourite
            furniture designs, all in one place.
          </p>

          <div className="wishlist-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Wishlist</span>
          </div>
        </div>
      </section>


      {/* ================= WISHLIST CONTENT ================= */}

      <section className="wishlist-content">

        <div className="wishlist-heading">
          <div>
            <span className="wishlist-label">SAVED FOR LATER</span>

            <h2>
              My <span>Wishlist</span>
            </h2>

            <p>
              {wishlist.length}{" "}
              {wishlist.length === 1 ? "item" : "items"} saved
              in your collection.
            </p>
          </div>

          {wishlist.length > 0 && (
            <button
              className="clear-wishlist-btn"
              onClick={clearWishlist}
            >
              <Trash2 size={16} />
              Clear Wishlist
            </button>
          )}
        </div>


        {/* ================= EMPTY WISHLIST ================= */}

        {wishlist.length === 0 ? (

          <div className="wishlist-empty">

            <div className="empty-wishlist-icon">
              <Heart size={48} strokeWidth={1.2} />
            </div>

            <h3>Your Wishlist is Empty</h3>

            <p>
              Looks like you haven't saved any furniture yet.
              Explore our collections and find something you love.
            </p>

            <Link
              to="/collections"
              className="wishlist-shop-btn"
            >
              Explore Collections
              <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          /* ================= PRODUCT GRID ================= */

          <div className="wishlist-grid">

            {wishlist.map((product) => (

              <div className="wishlist-card" key={product._id}>

                <div className="wishlist-card-image">

                  <Link to={`/product/${product._id}`}>
                    <img
                      src={product.image}
                      alt={product.name}
                    />
                  </Link>

                  <button
                    className="wishlist-remove-btn"
                    onClick={() =>
                      removeFromWishlist(product._id)
                    }
                    title="Remove from wishlist"
                  >
                    <Heart size={19} fill="currentColor" />
                  </button>

                  {product.discount > 0 && (
                    <span className="wishlist-discount">
                      {product.discount}% OFF
                    </span>
                  )}

                </div>


                <div className="wishlist-card-details">

                  <span className="wishlist-product-category">
  {typeof product.category === "object"
    ? product.category?.name || "Furniture"
    : product.category || "Furniture"}
</span>

                  <Link
                    to={`/product/${product._id}`}
                    className="wishlist-product-name"
                  >
                    {product.name}
                  </Link>

                  <div className="wishlist-price">

                    <strong>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </strong>

                    {product.oldPrice && (
                      <del>
                        ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                      </del>
                    )}

                  </div>


                  <div className="wishlist-card-actions">

                    <Link
                      to={`/product/${product._id}`}
                      className="wishlist-view-btn"
                    >
                      <ShoppingBag size={16} />
                      View Product
                    </Link>

                    <button
                      className="wishlist-delete-btn"
                      onClick={() =>
                        removeFromWishlist(product._id)
                      }
                      aria-label={`Remove ${product.name} from wishlist`}
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>


      {/* ================= BOTTOM CTA ================= */}

      {wishlist.length > 0 && (
        <section className="wishlist-bottom-cta">

          <div className="wishlist-cta-icon">
            <ShoppingCart size={28} />
          </div>

          <div className="wishlist-cta-content">
            <h3>Still Looking for Something Special?</h3>

            <p>
              Explore more beautiful furniture designs
              and create a space you'll love.
            </p>
          </div>

          <Link to="/collections">
            Continue Shopping
            <ArrowRight size={17} />
          </Link>

        </section>
      )}

    </div>
  );
};

export default Wishlist;