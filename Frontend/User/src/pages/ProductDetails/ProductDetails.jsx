import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../../context/CartContext"
import ProductCard from "../../components/ProductCard/ProductCard";

import "./ProductDetails.css";

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const ProductDetails = () => {
    const { id } = useParams();
    const { addToCart } = useCart()

    const [product, setProduct] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedImage, setSelectedImage] = useState(0);

    const [quantity, setQuantity] = useState(1);

    const [wishlist, setWishlist] = useState(false);
    const {
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
    } = useWishlist();

    // Fetch single product + all products (for related items) from backend
   useEffect(() => {
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [prodRes, allRes] = await Promise.all([
                fetch(`${BACKEND_URL}/api/product/${id}`),
                fetch(`${BACKEND_URL}/api/product/list`),
            ]);

            const prodData = await prodRes.json();
            const allData = await allRes.json();

            let currentProduct;

            if (prodData.success) {
                currentProduct = prodData.product;

                setProduct({
                    ...currentProduct,
                    id: currentProduct._id,
                    _id: currentProduct._id,
                    category:
                        typeof currentProduct.category === "object"
                            ? currentProduct.category?.name || ""
                            : currentProduct.category || "",
                });

                setWishlist(isInWishlist(currentProduct._id));

            } else {
                setError(prodData.message || "Product not found");
                return;
            }

            if (allData.success && currentProduct) {

                // Get category ID safely
                const currentCategoryId =
                    currentProduct.category?._id ||
                    currentProduct.category;

                // First find products from same category
                const sameCategoryProducts = allData.products.filter(
                    (item) => {
                        const itemCategoryId =
                            item.category?._id ||
                            item.category;

                        return (
                            String(itemCategoryId) ===
                                String(currentCategoryId) &&
                            item._id !== currentProduct._id
                        );
                    }
                );

                // If same category products are unavailable,
                // show products from other categories
                const otherProducts = allData.products.filter(
                    (item) => item._id !== currentProduct._id
                );

                const relatedProducts =
                    sameCategoryProducts.length > 0
                        ? sameCategoryProducts
                        : otherProducts;

                setRelated(relatedProducts.slice(0, 4));
            }

        } catch (err) {
            setError("Server error. Please try again.");
            console.error("Fetch product error:", err);

        } finally {
            setLoading(false);
        }
    };

    if (id) {
        fetchData();
    }

}, [id]);

    const productImages =
        product?.images?.length > 0
            ? product.images
            : [product?.image];

    const handleWishlist = () => {
        if (!product) return;
        if (wishlist) {
            removeFromWishlist(product._id);
            toast.info("Product removed from wishlist!");
        } else {
            addToWishlist(product);
            toast.success("Product added to wishlist!");
        }
    };

    // Reset gallery when product changes
    useEffect(() => {
        setSelectedImage(0);
        setQuantity(1);
    }, [id]);

    if (loading) {
        return (
            <section className="product-details-page" style={{ padding: "60px 20px", textAlign: "center" }}>
                <p>Loading product...</p>
            </section>
        );
    }

    if (!product || error) {
        return (
            <div className="product-not-found">
                <h2>{error || "Product Not Found"}</h2>
                <Link to="/collections">
                    Back to Collections
                </Link>
            </div>
        );
    }

    const handleAddToCart = async () => {
        try {
            await addToCart(product._id, quantity);
            toast.success("Product added to cart!");
        } catch (err) {
            toast.error(err.message || "Failed to add to cart");
        }
    };


    return (
        <section className="product-details-page">

            {/* BREADCRUMB */}
            <div className="product-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <Link to="/collections">Collections</Link>
                <span>/</span>
                <span>{product.name}</span>
            </div>

            <Link
                to="/collections"
                className="back-to-collections"
            >
                <ArrowLeft size={18} />
                Back to Collections
            </Link>


            {/* PRODUCT DETAILS */}
            <div className="product-details-container">

                {/* LEFT IMAGE GALLERY */}
                <div className="product-gallery">

                    {/* THUMBNAILS */}
                    <div className="product-thumbnails">

                        {productImages.map((image, index) => (
                            <button
                                key={index}
                                className={`product-thumbnail ${selectedImage === index ? "active" : ""
                                    }`}
                                onClick={() => setSelectedImage(index)}
                            >
                                <img
                                    src={image}
                                    alt={`${product.name} view ${index + 1}`}
                                />
                            </button>
                        ))}

                    </div>


                    {/* MAIN IMAGE */}
                    <div className="product-main-image">

                        {product.discount > 0 && (
                            <span className="details-discount">
                                {product.discount}% OFF
                            </span>
                        )}

                        <button
  className={`details-wishlist ${wishlist ? "wishlisted" : ""}`}
  onClick={handleWishlist}
>
  <Heart
    size={22}
    fill={wishlist ? "currentColor" : "none"}
  />
</button>

                        <img
                            key={selectedImage}
                            src={productImages[selectedImage]}
                            alt={product.name}
                            className="main-product-img"
                        />

                    </div>

                </div>


                {/* RIGHT PRODUCT INFORMATION */}
                <div className="product-details-info">

                    <span className="details-category">
                        {product.category}
                    </span>

                    <h1>{product.name}</h1>

                    {/* RATING */}
                    <div className="details-rating">

                        <div className="details-stars">
                            {[...Array(5)].map((_, index) => (
                                <Star
                                    key={index}
                                    size={17}
                                    fill={
                                        index < Math.round(product.rating)
                                            ? "#f5a623"
                                            : "none"
                                    }
                                    color="#f5a623"
                                />
                            ))}
                        </div>

                        <span>{product.rating}</span>

                        <small>
                            ({product.reviews} Reviews)
                        </small>

                    </div>


                    {/* PRICE */}
                    <div className="details-price">

                        <strong>
                            ₹{product.price.toLocaleString("en-IN")}
                        </strong>

                        {product.oldPrice && (
                            <del>
                                ₹{product.oldPrice.toLocaleString("en-IN")}
                            </del>
                        )}

                        {product.discount > 0 && (
                            <span>{product.discount}% OFF</span>
                        )}

                    </div>


                    <p className="details-description">
                        {product.description}
                    </p>


                    {/* PRODUCT INFORMATION */}
                    <div className="details-product-info">

                        <div>
                            <span>Material</span>
                            <strong>{product.material}</strong>
                        </div>

                        <div>
                            <span>Availability</span>
                            <strong className="stock-status">
                                {product.stock > 0
                                    ? "In Stock"
                                    : "Out of Stock"}
                            </strong>
                        </div>

                    </div>


                    {/* QUANTITY */}
                    <div className="details-quantity">

                        <span>Quantity</span>

                        <div className="quantity-control">

                            <button
                                onClick={() =>
                                    setQuantity((prev) => Math.max(1, prev - 1))
                                }
                                disabled={quantity <= 1}
                            >
                                -
                            </button>

                            <span>{quantity}</span>

                            <button
                                onClick={() =>
                                    setQuantity((prev) =>
                                        Math.min(product.stock, prev + 1)
                                    )
                                }
                                disabled={quantity >= product.stock}
                            >
                                +
                            </button>

                        </div>

                    </div>


                    {/* ACTION BUTTONS */}
                    <div className="details-actions">

                        <button
                            className="details-add-cart"
                            onClick={handleAddToCart}
                            disabled={product.stock <= 0}
                        >
                            <ShoppingCart size={19} />
                            Add To Cart
                        </button>
                        <button
  className={`wishlist-btn ${wishlist ? "wishlisted" : ""}`}
  onClick={handleWishlist}
>
  <Heart
    size={22}
    fill={wishlist ? "currentColor" : "none"}
  />
</button>

                    </div>


                    {/* SERVICE BENEFITS */}
                    <div className="details-benefits">

                        <div>
                            <Truck size={22} />
                            <span>Free Delivery</span>
                        </div>

                        <div>
                            <ShieldCheck size={22} />
                            <span>Premium Quality</span>
                        </div>

                        <div>
                            <RotateCcw size={22} />
                            <span>Easy Returns</span>
                        </div>

                    </div>

                </div>

            </div>


            {/* RELATED PRODUCTS */}
            {related.length > 0 && (
                <section className="related-products-section">

                    <div className="related-products-heading">

                        <div>
                            <span>YOU MAY ALSO LIKE</span>
                            <h2>Related Products</h2>
                            <p>
                                Discover more furniture pieces that complement
                                your style.
                            </p>
                        </div>

                        <Link to="/collections">
                            View All Products
                            <ArrowLeft size={16} className="related-arrow" />
                        </Link>

                    </div>


                    <div className="related-products-grid">

                        {related.map((item) => (
                            <ProductCard
                                key={item._id}
                                product={item}
                                onAddToCart={(selectedProduct) =>
                                    handleAddToCart(selectedProduct)
                                }
                                onWishlist={(selectedProduct) =>
                                    handleWishlist(selectedProduct)
                                }
                            />
                        ))}

                    </div>

                </section>
            )}

        </section>
    );
};

export default ProductDetails;
