import React from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import "./Hero.css";
import { assets } from "../../assets/assets";

const HeroSection = () => {
  return (
    <section className="hero-section">

      {/* Background Image */}
      <div className="hero-background">
        <img
          src={assets.woodyHero}
          alt="Premium luxury olive green sofa"
          className="hero-image"
        />
      </div>

      {/* Overlay */}
      <div className="hero-overlay"></div>

      {/* Hero Content */}
      <div className="hero-container">

        <div className="hero-content">

          <div className="hero-label">
            <span></span>
            PREMIUM FURNITURE
          </div>

          <h1>
            Crafted for <br />
            Comfort. Designed <br />
            for <span>Life.</span>
          </h1>

          <p>
            Discover timeless furniture that brings elegance,
            comfort, and personality to your home.
          </p>

          <div className="hero-buttons">
            <Link to="/collections" className="hero-btn primary-btn">
              Explore Collection
              <ArrowRight size={19} />
            </Link>

            {/* <Link to="/shop" className="hero-btn secondary-btn">
              Shop Now
            </Link> */}
          </div>

          <div className="hero-bottom-text">
            <span>01</span>
            <div className="hero-progress">
              <div></div>
            </div>
            <span>03</span>
          </div>

        </div>

      </div>

      {/* Slider Arrows */}
      {/* <button className="hero-arrow hero-prev" aria-label="Previous slide">
        <ChevronLeft size={23} />
      </button>

      <button className="hero-arrow hero-next" aria-label="Next slide">
        <ChevronRight size={23} />
      </button> */}

      {/* Decorative Element */}
      <div className="hero-circle"></div>

    </section>
  );
};

export default HeroSection;