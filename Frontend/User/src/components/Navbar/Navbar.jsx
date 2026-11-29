import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";

import {
  Sofa,
  Heart,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  LogOut
} from "lucide-react";

import "./Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("woody-token"))
  );

  const { wishlistCount } = useWishlist();
  const { cartCount } = useCart();

  const navigate = useNavigate();

  // Listen for login/logout changes
  useEffect(() => {
    const updateAuth = () => {
      setIsLoggedIn(Boolean(localStorage.getItem("woody-token")));
    };

    window.addEventListener("woody-auth-change", updateAuth);

    return () => {
      window.removeEventListener("woody-auth-change", updateAuth);
    };
  }, []);

  const collections = [
    { name: "All Collections", path: "/collections" },
    { name: "Living Room", path: "/collections/living-room" },
    { name: "Office", path: "/collections/office" },
    { name: "Bedroom", path: "/collections/bedroom" },
    { name: "Outdoor", path: "/collections/outdoor" },
    { name: "Other", path: "/collections/other" },
  ];

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="woody-header">
      <nav className="navbar">

        {/* LOGO */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <Sofa size={38} strokeWidth={2.2} />
          <span>WOODY</span>
        </Link>

        {/* NAVIGATION LINKS */}
        <div className={`navbar-links ${menuOpen ? "active" : ""}`}>

          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            Home
          </NavLink>

          {/* COLLECTION DROPDOWN */}
          <div
            className={`collection-dropdown ${
              collectionOpen ? "dropdown-open" : ""
            }`}
            onMouseEnter={() => setCollectionOpen(true)}
            onMouseLeave={() => setCollectionOpen(false)}
          >
            <button
              className="nav-link collection-toggle"
              onClick={() => setCollectionOpen(!collectionOpen)}
              aria-expanded={collectionOpen}
              aria-haspopup="true"
            >
              Collections
              <ChevronDown
                size={16}
                className={collectionOpen ? "rotate-icon" : ""}
              />
            </button>

            <div className="collection-menu">
              {collections.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `collection-menu-link ${
                      isActive ? "active-collection" : ""
                    }`
                  }
                  onClick={() => {
                    setCollectionOpen(false);
                    closeMenu();
                  }}
                >
                  {item.name}
                </NavLink>
              ))}
            </div>
          </div>

          <NavLink to="/about" className="nav-link" onClick={closeMenu}>
            About
          </NavLink>

          <NavLink to="/contact" className="nav-link" onClick={closeMenu}>
            Contact
          </NavLink>

        </div>

        {/* RIGHT SIDE ICONS */}
        <div className="navbar-actions">

          <NavLink to="/wishlist" className="nav-icon">
            <Heart size={22} />
            {wishlistCount > 0 && (
              <span className="wishlist-count">{wishlistCount}</span>
            )}
          </NavLink>

          {/* LOGIN / PROFILE ICON */}
          <Link
            to={isLoggedIn ? "/profile" : "/auth"}
            className="nav-icon"
            aria-label={isLoggedIn ? "User Profile" : "Login"}
          >
            <UserRound size={24} />
          </Link>

          <NavLink to="/cart" className="nav-icon" aria-label="Shopping cart">
            <ShoppingBag size={24} />

            {cartCount > 0 && (
              <span className="icon-badge">{cartCount}</span>
            )}
          </NavLink>

        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

      </nav>
    </header>
  );
};

export default Navbar;