import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import ProductCard from "../ProductCard/ProductCard";
import { useProducts } from "../../context/ProductContext";

import "./BestSelling.css";

const categories = ["All", "Sofas", "Chairs", "Beds", "Tables"];

const BestSelling = () => {
    const scrollRef = useRef(null);

    const [activeCategory, setActiveCategory] = useState("All");

    const {
        products: backendProducts = [],
        loading,
        error,
    } = useProducts();

    // Normalize category name
    const getCategoryName = (product) => {
        const category = product.category;

        if (typeof category === "object" && category !== null) {
            return category.name || "";
        }

        return category || "";
    };

    // Filter and sort products
    const filteredProducts = useMemo(() => {
        if (!Array.isArray(backendProducts)) return [];

        const filtered =
            activeCategory === "All"
                ? [...backendProducts]
                : backendProducts.filter((product) => {
                    const categoryName = getCategoryName(product);

                    return (
                        categoryName.toLowerCase() ===
                        activeCategory.toLowerCase()
                    );
                });

        // Best selling products first
        return filtered.sort(
            (a, b) => (b.totalSales || 0) - (a.totalSales || 0)
        );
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

    // Reset slider position when category changes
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
        <section className="best-selling-section">

            {/* SECTION HEADER */}
            <div className="best-selling-header">
                <span className="best-selling-label">
                    <span></span>
                    BEST SELLING
                    <span></span>
                </span>

                <h2>
                    Our Best Selling <span>Products</span>
                </h2>

                <p>
                    Discover our most loved furniture pieces, trusted by
                    customers for style, comfort, and lasting quality.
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

                <button
                    type="button"
                    className="product-slider-arrow prev-arrow"
                    onClick={() => scrollProducts("prev")}
                    aria-label="Previous products"
                >
                    <ChevronLeft size={24} />
                </button>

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
                                className="best-selling-card"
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

                <button
                    type="button"
                    className="product-slider-arrow next-arrow"
                    onClick={() => scrollProducts("next")}
                    aria-label="Next products"
                >
                    <ChevronRight size={24} />
                </button>

            </div>

        </section>
    );
};

export default BestSelling;
