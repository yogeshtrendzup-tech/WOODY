import React, { useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Award,
  Leaf,
  Sofa,
  ShieldCheck,
  Gem,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./About.css";

const About = () => {

  // Scroll reveal animation
  useEffect(() => {
    const elements = document.querySelectorAll(".about-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("about-visible");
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

  const reasons = [
    {
      icon: <Gem />,
      title: "Premium Quality",
      description:
        "We carefully select materials and finishes to bring you furniture that feels as good as it looks.",
    },
    {
      icon: <Sparkles />,
      title: "Timeless Design",
      description:
        "Our designs combine modern aesthetics with timeless elegance to complement every space.",
    },
    {
      icon: <Heart />,
      title: "Comfort First",
      description:
        "Every piece is thoughtfully designed to make your everyday living more comfortable.",
    },
    {
      icon: <ShieldCheck />,
      title: "Trusted Experience",
      description:
        "We aim to make your furniture shopping journey simple, enjoyable, and reliable.",
    },
  ];

  const values = [
    {
      icon: <Award />,
      title: "Quality Without Compromise",
      description:
        "We believe great furniture starts with attention to every little detail.",
    },
    {
      icon: <Heart />,
      title: "Design That Inspires",
      description:
        "We create furniture that brings personality and character to your spaces.",
    },
    {
      icon: <Sofa />,
      title: "Comfort in Every Detail",
      description:
        "Your comfort is at the heart of everything we design.",
    },
    {
      icon: <Leaf />,
      title: "Responsible Choices",
      description:
        "We believe in making thoughtful choices for a better living environment.",
    },
  ];

  return (
    <main className="about-page">

      {/* ================= ABOUT HERO ================= */}

      <section className="about-hero">

        <div className="about-hero-overlay"></div>

        <div className="about-hero-content about-reveal">

          <span className="about-eyebrow">
            GET TO KNOW WOODY
          </span>

          <h1>
            Creating Spaces.
            <br />
            <span>Inspiring Living.</span>
          </h1>

          <p>
            We believe furniture is more than just something
            you place in a room. It's what makes a house
            feel like home.
          </p>

          <a href="#our-story" className="about-primary-btn">
            Discover Our Story
            <ArrowRight size={18} />
          </a>

        </div>

        <div className="about-hero-bottom">
          <span>CRAFTED FOR COMFORT</span>
          <span>DESIGNED FOR LIFE.</span>
        </div>

      </section>


      {/* ================= OUR STORY ================= */}

      <section className="about-story-section" id="our-story">

        <div className="about-story-image about-reveal">

          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000"
            alt="Elegant WOODY living room"
          />

          <div className="story-image-badge">
            <span>WOODY</span>
            <p>Crafted for Better Living</p>
          </div>

        </div>

        <div className="about-story-content about-reveal">

          <span className="about-section-label">
            OUR STORY
          </span>

          <h2>
            Every Piece Has
            <span> A Story.</span>
          </h2>

          <p>
            At WOODY, our love for beautiful spaces inspires
            everything we do. We believe that the right
            furniture can transform an ordinary room into
            a place filled with warmth, comfort, and memories.
          </p>

          <p>
            Our approach brings together thoughtful design,
            everyday functionality, and a passion for
            craftsmanship. From relaxing living rooms to
            inspiring workspaces, we want every piece to
            make your space feel special.
          </p>

          <p>
            Because at the end of the day, furniture isn't
            just about filling a space. It's about creating
            a place where life happens.
          </p>

          <Link to="/collections" className="about-text-link">
            Explore Our Furniture
            <ArrowRight size={17} />
          </Link>

        </div>

      </section>


      {/* ================= MISSION & VISION ================= */}

      <section className="about-mission-section">

        <div className="about-section-heading about-reveal">

          <span className="about-section-label">
            WHAT DRIVES US
          </span>

          <h2>
            Our Mission & <span>Vision</span>
          </h2>

          <p>
            The purpose behind everything we create
            and the future we believe in.
          </p>

        </div>


        <div className="mission-vision-grid">

          <div className="mission-card about-reveal">

            <div className="mission-icon">
              <Heart size={28} />
            </div>

            <span>01 / OUR MISSION</span>

            <h3>
              Making Everyday Living Beautiful.
            </h3>

            <p>
              To create thoughtfully designed furniture
              that combines comfort, functionality, and
              timeless elegance, making beautiful living
              spaces accessible to everyone.
            </p>

          </div>


          <div className="vision-card about-reveal">

            <div className="mission-icon">
              <Sparkles size={28} />
            </div>

            <span>02 / OUR VISION</span>

            <h3>
              Inspiring Better Living.
            </h3>

            <p>
              To become a trusted furniture brand that
              transforms everyday spaces into beautiful,
              meaningful living experiences through
              design and innovation.
            </p>

          </div>

        </div>

      </section>


      {/* ================= CRAFTSMANSHIP ================= */}

      <section className="about-craft-section">

        <div className="craft-image about-reveal">

          <img
            src="https://images.unsplash.com/photo-1601058268499-e52658b8bb88?w=1000"
            alt="Furniture craftsmanship and woodworking"
          />

        </div>

        <div className="craft-content about-reveal">

          <span className="about-section-label">
            THE ART OF MAKING
          </span>

          <h2>
            Crafted With Passion.
            <span> Built to Inspire.</span>
          </h2>

          <p>
            Beautiful furniture is the result of thoughtful
            design, attention to detail, and a commitment
            to quality.
          </p>

          <p>
            We believe every detail matters — from the
            materials and textures to the finishing touches
            that bring a furniture piece to life.
          </p>

          <div className="craft-features">

            <div>
              <CheckCircle2 size={19} />
              <span>Thoughtfully Selected Materials</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Attention to Every Detail</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Comfortable and Functional Designs</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Beautiful Finishing and Quality</span>
            </div>

          </div>

        </div>

      </section>


      {/* ================= WHY CHOOSE WOODY ================= */}

      <section className="why-woody-section">

        <div className="about-section-heading about-reveal">

          <span className="about-section-label">
            THE WOODY DIFFERENCE
          </span>

          <h2>
            Why Choose <span>WOODY?</span>
          </h2>

          <p>
            Thoughtful furniture. Beautiful designs.
            A better living experience.
          </p>

        </div>


        <div className="why-woody-grid">

          {reasons.map((item, index) => (

            <div
              className="why-woody-card about-reveal"
              key={index}
              style={{
                transitionDelay: `${index * 100}ms`,
              }}
            >

              <div className="why-icon">
                {item.icon}
              </div>

              <span className="why-number">
                0{index + 1}
              </span>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

            </div>

          ))}

        </div>

      </section>


      {/* ================= CORE VALUES ================= */}

      <section className="about-values-section">

        <div className="about-values-heading about-reveal">

          <span className="about-section-label">
            WHAT WE BELIEVE IN
          </span>

          <h2>
            Our Core <span>Values</span>
          </h2>

          <p>
            The principles that shape our designs,
            our decisions, and our customer experience.
          </p>

        </div>


        <div className="about-values-grid">

          {values.map((item, index) => (

            <div
              className="about-value-item about-reveal"
              key={index}
            >

              <div className="value-icon">
                {item.icon}
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

            </div>

          ))}

        </div>

      </section>


      {/* ================= FINAL CTA ================= */}

      <section className="about-cta-section">

        <div className="about-cta-content about-reveal">

          <span>MAKE YOUR SPACE YOUR OWN</span>

          <h2>
            Let's Create Your
            <br />
            <span>Dream Space.</span>
          </h2>

          <p>
            Discover furniture that reflects your personality
            and makes every moment feel special.
          </p>

          <Link to="/collections" className="about-cta-btn">
            Explore Collections
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

    </main>
  );
};

export default About;