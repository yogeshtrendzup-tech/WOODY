import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { ArrowRight } from "lucide-react";

import ProductCard from "../ProductCard/ProductCard";
import { useProducts } from "../../context/ProductContext";

import "./NewArrivals.css";

const categories = ["All", "Sofas", "Chairs", "Beds", "Tables"];

const NewArrivals = () => {
    const scrollRef = useRef(null);

    const [activeCategory, setActiveCategory] = useState("All");

    const {
        products: backendProducts = [],
        loading,
        error,
    } = useProducts();

    // Get Category Name
    const getCategoryName = (product) => {
        const category = product.category;

        if (typeof category === "object" && category !== null) {
            return category.name || "";
        }

        return category || "";
    };

    // Filter and Sort Latest Products
    const filteredProducts = useMemo(() => {
        if (!Array.isArray(backendProducts)) return [];

        const filtered =
            activeCategory === "All"
                ? [...backendProducts]
                : backendProducts.filter((product) => {
                    return (
                        getCategoryName(product).toLowerCase() ===
                        activeCategory.toLowerCase()
                    );
                });

        // Latest products first
        return filtered.sort((a, b) => {
            return (
                new Date(b.createdAt || 0).getTime() -
                new Date(a.createdAt || 0).getTime()
            );
        });
    }, [backendProducts, activeCategory]);

    // Horizontal Scroll
    const scrollProducts = (direction) => {
        if (!scrollRef.current) return;

        const scrollAmount = scrollRef.current.clientWidth * 0.8;

        scrollRef.current.scrollBy({
            left: direction === "next" ? scrollAmount : -scrollAmount,
            behavior: "smooth",
        });
    };

    // Category Change
    const handleCategoryChange = (category) => {
        setActiveCategory(category);

        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                left: 0,
                behavior: "smooth",
            });
        }
    };

    return (
        <section className="best-selling-section new-arrivals-section">

            {/* SECTION HEADER */}
            <div className="best-selling-header">

                <span className="best-selling-label">
                    <span></span>
                    NEW ARRIVALS
                    <span></span>
                </span>

                <h2>
                    Our New Arrival <span>Collection</span>
                </h2>

                <p>
                    Explore the latest additions to our furniture collection,
                    designed to bring freshness, style, and comfort to your space.
                </p>

            </div>

            {/* CATEGORY FILTERS */}
            <div className="product-toolbar">

                <div className="category-filters">
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            className={
                                activeCategory === category
                                    ? "category-btn active"
                                    : "category-btn"
                            }
                            onClick={() => handleCategoryChange(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                <Link to="/collections" className="view-all-products">
                    View All Products
                    <ArrowRight size={19} />
                </Link>

            </div>

            {/* PRODUCT SLIDER */}
            <div className="product-slider-wrapper">

                <div className="products-slider" ref={scrollRef}>

                    {loading ? (
                        <div className="no-products">
                            Loading products...
                        </div>
                    ) : error ? (
                        <div className="no-products">
                            Unable to load products. Please try again.
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        filteredProducts.map((product) => (
                            <div
                                className="new-arrivals-card"
                                key={product._id}
                            >
                                <ProductCard product={product} />
                            </div>
                        ))
                    ) : (
                        <div className="no-products">
                            No products available in this category.
                        </div>
                    )}

                </div>

            </div>

        </section>
    );
};

export default NewArrivals;
