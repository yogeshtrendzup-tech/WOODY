import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import {
  Star,
  ChevronLeft,
  ChevronRight,
  Users,
  Package,
  ShieldCheck,
  BadgeCheck,
  Quote,
} from "lucide-react";

import "./CustomerReviews.css";
import { assets } from "../../assets/assets";



const reviews = [
  {
    id: 1,
    name: "Rahul Verma",
    location: "Delhi",
    image: `${assets.men1}`,
    productImage: `${assets.sofa}`,
    product: "Modern Velvet Sofa",
    rating: 5,
    review:
      "The sofa is absolutely stunning! Super comfortable, premium quality, and it perfectly fits my living room. Highly recommend WOODY!",
  },
  {
    id: 2,
    name: "Priya Sharma",
    location: "Lucknow",
    image: `${assets.women1}`,
    productImage: `${assets.bed1}`,
    product: "Premium Wooden Bed",
    rating: 5,
    review:
      "I ordered a wooden bed, and the finish and build quality are excellent. The delivery was on time and the assembly was hassle-free.",
  },
  {
    id: 3,
    name: "Aman Gupta",
    location: "Bangalore",
    image: `${assets.men2}`,
    productImage: `${assets.roundTable}`,
    product: "Round Coffee Table",
    rating: 5,
    review:
      "Beautiful designs and great customer service! The coffee table added a modern touch to my home. Totally worth it.",
  },
];

const statistics = [
  {
    id: 1,
    icon: Users,
    number: "10,000+",
    label: "Happy Customers",
  },
  {
    id: 2,
    icon: Star,
    number: "4.8/5",
    label: "Average Rating",
  },
  {
    id: 3,
    icon: Package,
    number: "50,000+",
    label: "Products Delivered",
  },
  {
    id: 4,
    icon: ShieldCheck,
    number: "100%",
    label: "Genuine Reviews",
  },
];

const CustomerReviews = () => {
  const sliderRef = useRef(null);
  const sectionRef = useRef(null);

  // Scroll Reveal Animation
  useEffect(() => {
    const elements =
      sectionRef.current?.querySelectorAll(".review-reveal");

    if (!elements) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("review-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  // Horizontal Slider
  const scrollReviews = (direction) => {
    if (!sliderRef.current) return;

    const scrollAmount =
      sliderRef.current.querySelector(".review-card")?.offsetWidth + 25 ||
      350;

    sliderRef.current.scrollBy({
      left: direction === "next" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section
      className="customer-reviews-section"
      ref={sectionRef}
    >

      {/* SECTION HEADER */}
      <div className="reviews-header review-reveal">

        <span className="reviews-label">
          <span></span>
          CUSTOMER REVIEWS
          <span></span>
        </span>

        <h2>
          What Our <span>Customers Say</span>
        </h2>

        <p>
          Real experiences from our happy customers who brought
          comfort and style home with WOODY.
        </p>

      </div>


      {/* REVIEW SLIDER */}
      <div className="reviews-slider-wrapper review-reveal">

      

        <div className="reviews-slider" ref={sliderRef}>

          {reviews.map((item, index) => (

            <div
              className="review-card"
              key={item.id}
              style={{
                transitionDelay: `${index * 120}ms`,
              }}
            >

              {/* REVIEW CONTENT */}
              <div className="review-card-content">

                <div className="review-quote">
                  <Quote size={27} fill="currentColor" />
                </div>

                {/* STARS */}
                <div className="review-stars">
                  {[...Array(item.rating)].map((_, index) => (
                    <Star
                      key={index}
                      size={19}
                      fill="currentColor"
                    />
                  ))}
                </div>

                {/* REVIEW TEXT */}
                <p className="review-text">
                  "{item.review}"
                </p>

                {/* CUSTOMER INFO */}
                <div className="review-customer">

                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div className="customer-details">

                    <h4>
                      {item.name}
                      <BadgeCheck
                        size={18}
                        fill="#16a34a"
                        color="#16a34a"
                      />
                    </h4>

                    <span>{item.location}</span>

                  </div>

                </div>

              </div>


              {/* PRODUCT IMAGE */}
              <div className="review-product-image">

                <img
                  src={item.productImage}
                  alt={item.product}
                />

                <div className="review-product-overlay">
                  <span>{item.product}</span>
                </div>

              </div>

            </div>

          ))}

        </div>


      

      </div>


      {/* SLIDER DOTS */}
      {/* <div className="reviews-slider-dots">
        <span className="active"></span>
        <span></span>
        <span></span>
      </div> */}


      {/* STATISTICS */}
      <div className="review-statistics">

        {statistics.map((stat, index) => {

          const Icon = stat.icon;

          return (
            <div
              className="review-stat-item review-reveal"
              key={stat.id}
              style={{
                transitionDelay: `${index * 120}ms`,
              }}
            >

              <div className="review-stat-icon">
                <Icon size={42} strokeWidth={1.6} />
              </div>

              <div className="review-stat-info">

                <h3>{stat.number}</h3>
                <p>{stat.label}</p>

              </div>

            </div>
          );
        })}

      </div>


      {/* BOTTOM CTA */}
      <div className="reviews-bottom review-reveal">

        <p>
          Have you purchased from WOODY?
        </p>

        <Link to="/contact" className="write-review-btn">
          Share Your Experience
        </Link>

      </div>

    </section>
  );
};

export default CustomerReviews;