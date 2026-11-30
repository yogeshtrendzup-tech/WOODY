import React, { useMemo, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { toast } from "react-toastify";

import {
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  List,
  X,
} from "lucide-react";

import ProductCard from "../../components/ProductCard/ProductCard";

import "./Collections.css";

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

// PRODUCT CATEGORIES
const categories = [
  { name: "All Products", value: "All" },
  { name: "Sofas", value: "Sofas" },
  { name: "Chairs", value: "Chairs" },
  { name: "Beds", value: "Beds" },
  { name: "Tables", value: "Tables" },
  { name: "Storage", value: "Storage" },
  { name: "Dining Sets", value: "Dining" },
  { name: "Lighting", value: "Lighting" },
];

const Collections = () => {
  const { room } = useParams();
  const { addToCart } = useCart();
  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(100000);
  const [sortBy, setSortBy] = useState("Popular");
  const [view, setView] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const productsPerPage = 9;

  // Fetch real products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${BACKEND_URL}/api/product/list`);
        const data = await res.json();
        if (data.success) {
          const normalized = data.products.map((p) => ({
            ...p,
            id: p._id,
            _id: p._id,
            category: p.category?.name || p.category || "All",
            room: p.room || "Other",
          }));
          setProducts(normalized);
        } else {
          toast.error(data.message || "Failed to load products");
        }
      } catch (err) {
        console.error("Fetch products error:", err);
        toast.error("Server error. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // =====================================
  // COLLECTION NAME
  // =====================================

  const selectedRoom = room
    ? room.replace(/-/g, " ").toLowerCase()
    : null;

  const pageTitle = room
    ? room
        .split("-")
        .map(
          (word) =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ")
    : "Our Collections";

  // =====================================
  // FILTER AND SORT PRODUCTS
  // =====================================

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      // Collection filter
      const roomMatch =
        !selectedRoom ||
        product.room?.toLowerCase() === selectedRoom;

      // Category filter
      const categoryMatch =
        category === "All" ||
        product.category === category;

      // Price filter
      const priceMatch = product.price <= maxPrice;

      return roomMatch && categoryMatch && priceMatch;
    });

    // Sorting
    if (sortBy === "Price: Low to High") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "Price: High to Low") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "Newest") {
      result.sort((a, b) => Number(b._id) - Number(a._id));
    } else if (sortBy === "Top Rated") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [selectedRoom, category, maxPrice, sortBy, products]);

  // =====================================
  // PAGINATION
  // =====================================

  const totalPages = Math.ceil(
    filteredProducts.length / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const displayedProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // Reset pagination when filters or collection change
  useEffect(() => {
    setCurrentPage(1);
  }, [category, maxPrice, sortBy, room]);

  // =====================================
  // CLEAR FILTERS
  // =====================================

  const clearFilters = () => {
    setCategory("All");
    setMaxPrice(100000);
    setSortBy("Popular");
    setCurrentPage(1);
  };

  // =====================================
  // ADD TO CART (backend via CartContext)
  // =====================================

  const handleAddToCart = async (product) => {
    try {
      await addToCart(product._id, 1);
      toast.success("Product added to cart!");
    } catch (err) {
      toast.error(err.message || "Failed to add to cart");
    }
  };

  // =====================================
  // WISHLIST (localStorage, no backend route)
  // =====================================

  const handleWishlist = (product) => {
    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
      toast.info("Product removed from wishlist!");
    } else {
      addToWishlist(product);
      toast.success("Product added to wishlist!");
    }
  };

  if (loading) {
    return (
      <section className="collections-page" style={{ padding: "60px 20px", textAlign: "center" }}>
        <p>Loading collections...</p>
      </section>
    );
  }

  return (
    <section className="collections-page">

      {/* =====================================
          COLLECTION HERO
      ===================================== */}

      <div className="collections-hero">

        <div className="collections-hero-content">

          <span>
            Home / Collections
            {room && ` / ${pageTitle}`}
          </span>

          <h1>{pageTitle}</h1>

          <p>
            Discover premium furniture for every space in your home.
          </p>

        </div>

      </div>


      {/* =====================================
          MAIN COLLECTION AREA
      ===================================== */}

      <div className="collections-layout">

        {/* MOBILE FILTER BUTTON */}

        <button
          className="mobile-filter-button"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <SlidersHorizontal size={18} />
          Filters
        </button>


        {/* =====================================
            FILTER SIDEBAR
        ===================================== */}

        <aside
          className={`collections-sidebar ${
            mobileFiltersOpen ? "sidebar-open" : ""
          }`}
        >

          {/* FILTER HEADER */}

          <div className="filter-header">

            <h3>
              <SlidersHorizontal size={19} />
              Filters
            </h3>

            <button onClick={clearFilters}>
              Clear All
            </button>

            <button
              className="close-mobile-filter"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Close filters"
            >
              <X size={20} />
            </button>

          </div>


          {/* CATEGORY FILTER */}

          <div className="filter-group">

            <h3>Category</h3>

            {categories.map((item) => (
              <label
                className="filter-option"
                key={item.value}
              >

                <input
                  type="radio"
                  name="category"
                  checked={category === item.value}
                  onChange={() => {
                    setCategory(item.value);
                    setMobileFiltersOpen(false);
                  }}
                />

                <span>{item.name}</span>

              </label>
            ))}

          </div>


          {/* PRICE FILTER */}

          <div className="filter-group price-filter">

            <h3>Price Range</h3>

            <input
              type="range"
              min="5000"
              max="100000"
              step="1000"
              value={maxPrice}
              onChange={(e) =>
                setMaxPrice(Number(e.target.value))
              }
            />

            <div className="price-range-labels">

              <span>₹5,000</span>

              <span>
                ₹{maxPrice.toLocaleString("en-IN")}
              </span>

            </div>

          </div>

        </aside>


        {/* =====================================
            PRODUCTS AREA
        ===================================== */}

        <div className="collections-main">

          {/* TOOLBAR */}

          <div className="collections-toolbar">

            <p>
              Showing{" "}
              {filteredProducts.length === 0
                ? 0
                : startIndex + 1}
              {" - "}
              {Math.min(
                startIndex + productsPerPage,
                filteredProducts.length
              )}
              {" "}of {filteredProducts.length} products
            </p>


            <div className="collection-toolbar-actions">

              <label htmlFor="sort-products">
                Sort By:
              </label>

              <div className="sort-select">

                <select
                  id="sort-products"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value)
                  }
                >
                  <option value="Popular">Popular</option>
                  <option value="Newest">Newest</option>
                  <option value="Top Rated">Top Rated</option>
                  <option value="Price: Low to High">
                    Price: Low to High
                  </option>
                  <option value="Price: High to Low">
                    Price: High to Low
                  </option>
                </select>

                <ChevronDown size={16} />

              </div>


              {/* GRID VIEW */}

              <button
                className={`view-button ${
                  view === "grid" ? "active" : ""
                }`}
                onClick={() => setView("grid")}
                aria-label="Grid view"
              >
                <Grid2X2 size={19} />
              </button>


              {/* LIST VIEW */}

              <button
                className={`view-button ${
                  view === "list" ? "active" : ""
                }`}
                onClick={() => setView("list")}
                aria-label="List view"
              >
                <List size={20} />
              </button>

            </div>

          </div>


          {/* =====================================
              PRODUCT GRID
          ===================================== */}

          {displayedProducts.length > 0 ? (

            <div
              className={`collections-products ${view}-view`}
            >

              {displayedProducts.map((product, index) => (

                <div
                  className="collection-reveal"
                  key={product._id}
                  style={{
                    transitionDelay: `${index * 70}ms`,
                  }}
                >

                  <ProductCard
                    product={product}
                    onAddToCart={(selectedProduct) =>
                      handleAddToCart(selectedProduct)
                    }
                    onWishlist={(selectedProduct) =>
                      handleWishlist(selectedProduct)
                    }
                  />

                </div>

              ))}

            </div>

          ) : (

            <div className="no-products">
  <h3>No Products Found</h3>

  <p>
    No furniture found in this collection.
    Try changing your filters.
  </p>

  <button onClick={clearFilters}>
    Clear Filters
  </button>
</div>

          )}


          {/* =====================================
              PAGINATION
          ===================================== */}

          {totalPages > 1 && (

            <div className="collections-pagination">

              {/* PREVIOUS */}

              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => page - 1)
                }
              >
                <ChevronLeft size={20} />
              </button>


              {/* PAGE NUMBERS */}

              {Array.from(
                { length: totalPages },
                (_, index) => (

                  <button
                    key={index}
                    className={
                      currentPage === index + 1
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      setCurrentPage(index + 1)
                    }
                  >
                    {index + 1}
                  </button>

                )
              )}


              {/* NEXT */}

              <button
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => page + 1)
                }
              >
                <ChevronRight size={20} />
              </button>

            </div>

          )}

        </div>

      </div>

    </section>
  );
};

export default Collections;
