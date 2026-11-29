
import React from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import {
  Star,
  Heart,
  ShoppingCart,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

import "./ProductCard.css";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  // Check Wishlist Status
  const isWishlisted = isInWishlist(product._id);

  // Add to Cart
  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart(product._id, 1);

    toast.success("Product added to cart!");
  };

  // Wishlist Toggle
  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isWishlisted) {
      removeFromWishlist(product._id);
      toast.info("Removed from wishlist!");
    } else {
      addToWishlist(product);
      toast.success("Added to wishlist!");
    }
  };

  return (
    <div className="collection-product-card">

      {/* PRODUCT LINK */}
      <Link
        to={`/product/${product._id}`}
        className="product-card-link"
        aria-label={`View ${product.name}`}
      >

        {/* PRODUCT IMAGE */}
        <div className="collection-product-image">

          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
          />

          {product.discount > 0 && (
            <span className="product-discount">
              -{product.discount}%
            </span>
          )}

        </div>

        {/* PRODUCT DETAILS */}
        <div className="collection-product-info">

          <h3>{product.name}</h3>

          <div className="product-rating">
            <Star
              size={16}
              fill="#ff9d00"
              color="#ff9d00"
            />

            <span>{product.rating}</span>

            <small>
              ({product.reviews} Reviews)
            </small>
          </div>

          <div className="collection-product-bottom">

            <div className="collection-product-price">

              <strong>
                ₹{product.price.toLocaleString("en-IN")}
              </strong>

              {product.oldPrice && (
                <del>
                  ₹{product.oldPrice.toLocaleString("en-IN")}
                </del>
              )}

            </div>

          </div>

        </div>

      </Link>

      {/* WISHLIST */}
      <button
        type="button"
        className={`product-wishlist ${
          isWishlisted ? "wishlisted" : ""
        }`}
        onClick={handleWishlist}
        aria-label={
          isWishlisted
            ? "Remove from wishlist"
            : "Add to wishlist"
        }
      >
        <Heart
          size={19}
          fill={isWishlisted ? "currentColor" : "none"}
        />
      </button>

      {/* ADD TO CART */}
      <button
        type="button"
        className="product-add-cart"
        onClick={handleAddToCart}
      >
        <ShoppingCart size={17} />
        Add to Cart
      </button>

    </div>
  );
};

export default ProductCard;
