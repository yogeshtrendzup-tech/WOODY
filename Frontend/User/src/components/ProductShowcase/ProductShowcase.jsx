import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import {
  Sofa,
  Leaf,
  ShieldCheck,
  ArrowRight,
  Play,
  Volume2,
  Pause,
} from "lucide-react";

import "./ProductShowcase.css";
import { assets } from "../../assets/assets";




const showcaseData = [
  {
    id: 1,
    label: "FEATURED VIDEO",
    category: "Living Room Collection",
    description:
      "A closer look at our premium living room furniture — where modern design meets everyday comfort.",

    video: `${assets.video1}`,
    poster: `${assets.living_room}`,

    features: [
      {
        icon: Sofa,
        title: "Modern Designs",
        description: "Stylish pieces for every home.",
      },
      {
        icon: Leaf,
        title: "Premium Materials",
        description: "Durable, sustainable, and long-lasting.",
      },
      {
        icon: ShieldCheck,
        title: "Everyday Comfort",
        description: "Designed for relaxation and real living.",
      },
    ],

    buttonText: "Explore Collection",
    link: "/collections",
  },

//   {
//     id: 2,
//     label: "FEATURED VIDEO",
//     category: "Bedroom Collection",
//     description:
//       "Discover peaceful bedroom spaces designed with premium materials, timeless elegance, and exceptional comfort.",

//     video: `${assets.video1}`,
//     poster: `${assets.living_room}`,

//     features: [
//       {
//         icon: Sofa,
//         title: "Elegant Furniture",
//         description: "Beautiful designs for restful spaces.",
//       },
//       {
//         icon: Leaf,
//         title: "Quality Materials",
//         description: "Carefully selected premium finishes.",
//       },
//       {
//         icon: ShieldCheck,
//         title: "Lasting Comfort",
//         description: "Made for better everyday living.",
//       },
//     ],

//     buttonText: "Explore Bedroom",
//     link: "/collections",
//   },
];


const ShowcaseCard = ({ item, index }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(true);

  const toggleVideo = async () => {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
        setIsPlaying(true);
      } catch (error) {
        console.error("Video playback failed:", error);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;

    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  return (
    <div
      className={`showcase-row reveal ${
        index % 2 !== 0 ? "reverse-row" : ""
      }`}
    >

      {/* VIDEO SIDE */}
      <div className="showcase-video-container">

        <div className="showcase-video">

          <video
            ref={videoRef}
            src={item.video}
            poster={item.poster}
            muted
            playsInline
            preload="metadata"
            onEnded={() => setIsPlaying(false)}
          />

          {/* VIDEO CATEGORY */}
          <div className="video-category">
            <Play size={17} fill="currentColor" />
            {item.category}
          </div>

          {/* CENTER PLAY BUTTON */}
          {!isPlaying && (
            <button
              className="video-play-btn"
              onClick={toggleVideo}
              aria-label="Play video"
            >
              <Play size={30} fill="currentColor" />
            </button>
          )}

          {/* VIDEO CONTROLS */}
          <div className="video-controls">

            <button
              onClick={toggleVideo}
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? (
                <Pause size={21} />
              ) : (
                <Play size={21} fill="currentColor" />
              )}
            </button>

            <span className="video-status">
              {isPlaying ? "Now Playing" : "Watch Video"}
            </span>

            <button
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
            >
              <Volume2 size={21} />
            </button>

          </div>

        </div>

      </div>


      {/* CONTENT SIDE */}
      <div className="showcase-content">

        <span className="showcase-label">
          <span></span>
          {item.label}
          <span></span>
        </span>

        <h3>
          {item.category.split(" ")[0]}{" "}
          <span>
            {item.category.split(" ").slice(1).join(" ")}
          </span>
        </h3>

        <p className="showcase-description">
          {item.description}
        </p>


        {/* FEATURES */}
        <div className="showcase-features">

          {item.features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                className="showcase-feature"
                key={index}
                style={{
                  transitionDelay: `${index * 120}ms`,
                }}
              >

                <div className="feature-icon">
                  <Icon size={29} strokeWidth={1.7} />
                </div>

                <div className="feature-text">
                  <h4>{feature.title}</h4>
                  <p>{feature.description}</p>
                </div>

              </div>
            );
          })}

        </div>


        {/* CTA BUTTON */}
        <Link to={item.link} className="showcase-button">
          {item.buttonText}
          <ArrowRight size={20} />
        </Link>

      </div>

    </div>
  );
};


const ProductShowcase = () => {
  const sectionRef = useRef(null);

  // Scroll Reveal Animation
  useEffect(() => {
    const elements =
      sectionRef.current?.querySelectorAll(".reveal");

    if (!elements) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("showcase-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();

  }, []);

  return (
    <section
      className="product-showcase-section"
      ref={sectionRef}
    >

      {/* SECTION HEADER */}
      <div className="showcase-header reveal">

         <span className="best-selling-label">
          <span></span>
          OUR WORK
          <span></span>
        </span>

        <h2>
          Product <span>Showcase</span>
        </h2>

        <p>
          Watch our furniture in real spaces and see the
          craftsmanship, comfort, and design that make WOODY unique.
        </p>

      </div>


      {/* SHOWCASE VIDEOS */}
      <div className="showcase-container">

        {showcaseData.map((item, index) => (
          <ShowcaseCard
            key={item.id}
            item={item}
            index={index}
          />
        ))}

      </div>


      {/* BOTTOM FEATURES */}
      <div className="showcase-bottom reveal">

        <div>
          <Sofa size={30} />
          <span>Real Setup</span>
        </div>

        <div>
          <Leaf size={30} />
          <span>Premium Craftsmanship</span>
        </div>

        <div>
          <ShieldCheck size={30} />
          <span>Modern & Functional</span>
        </div>

      </div>

    </section>
  );
};

export default ProductShowcase;