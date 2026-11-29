import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sofa,
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
} from "lucide-react";

import {
  FaInstagram,
  FaFacebookF,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";

import "./Footer.css";

const Footer = () => {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    alert("Thank you for subscribing to WOODY!");
    setEmail("");
  };

  return (
    <footer className="woody-footer">

      {/* NEWSLETTER SECTION */}
      <div className="footer-newsletter">
        <div className="newsletter-content">
          <span className="newsletter-label">STAY INSPIRED</span>

          <h2>
            Make Your Home <br />
            <span>More Beautiful.</span>
          </h2>

          <p>
            Subscribe to our newsletter for exclusive offers,
            new collections, and interior inspiration.
          </p>
        </div>

        <form className="newsletter-form" onSubmit={handleSubscribe}>
          <div className="newsletter-input">
            <Mail size={19} />

            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" aria-label="Subscribe">
              <ArrowRight size={20} />
            </button>
          </div>

          <small>
            By subscribing, you agree to receive updates from WOODY.
          </small>
        </form>
      </div>

      {/* MAIN FOOTER */}
      <div className="footer-main">

        {/* BRAND INFORMATION */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <Sofa size={38} />
            <span>WOODY</span>
          </Link>

          <p>
            Crafted for Comfort. Designed for Life.
            Discover timeless furniture that transforms
            your house into a beautiful home.
          </p>

          <div className="footer-socials">

  <a href="#" aria-label="Instagram">
    <FaInstagram />
  </a>

  <a href="#" aria-label="Facebook">
    <FaFacebookF />
  </a>

  <a href="#" aria-label="Twitter">
    <FaTwitter />
  </a>

  <a href="#" aria-label="YouTube">
    <FaYoutube />
  </a>

</div>
        </div>

        {/* QUICK LINKS */}
        <div className="footer-column">
          <h3>Explore</h3>

          <Link to="/">Home</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/shop">All Furniture</Link>
          <Link to="/about">Our Story</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        {/* CUSTOMER SUPPORT */}
        <div className="footer-column">
          <h3>Customer Care</h3>

          <Link to="/contact">FAQs</Link>
          <Link to="/contact">Shipping & Delivery</Link>
          <Link to="/contact">Returns & Refunds</Link>
          <Link to="/contact">Privacy Policy</Link>
          <Link to="/contact">Terms & Conditions</Link>
        </div>

        {/* CONTACT INFORMATION */}
        <div className="footer-column footer-contact">
          <h3>Get In Touch</h3>

          <div className="contact-item">
            <MapPin size={19} />
            <span>Your business address here</span>
          </div>

          <div className="contact-item">
            <Phone size={19} />
            <span>+91 9868452501</span>
          </div>

          <div className="contact-item">
            <Mail size={19} />
            <span>hello@woody.com</span>
          </div>

          <Link to="/contact" className="footer-contact-link">
            Contact Us <ArrowUpRight size={16} />
          </Link>
        </div>

      </div>

      {/* FOOTER BOTTOM */}
      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} WOODY. All Rights Reserved.
        </p>

        <p className="footer-tagline">
          Crafted with <span>♥</span> for Beautiful Living.
        </p>

        <div className="footer-bottom-links">
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>

      </div>

    </footer>
  );
};

export default Footer;