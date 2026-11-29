import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import "./OfferBanner.css";
import { assets } from "../../assets/assets";


const OfferBanner = () => {
  const bannerRef = useRef(null);

  useEffect(() => {
    const element = bannerRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add("offer-visible");
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <section className="offer-section">

      <div className="offer-banner reveal-offer" ref={bannerRef}>

        {/* BACKGROUND IMAGE */}
        <img
          src={assets.banner1}
          alt="WOODY furniture special offer"
          className="offer-banner-image"
        />

        

      </div>

    </section>
  );
};

export default OfferBanner;