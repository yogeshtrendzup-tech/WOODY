
import React, { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  Send,
  ChevronDown,
  MessageCircle,
  Headphones,
  CheckCircle2,
} from "lucide-react";

import { toast } from "react-toastify";
import "./Contact.css";

const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const faqs = [
  {
    question: "How can I place an order?",
    answer:
      "You can browse our collections, select your favourite furniture, and add it to your cart. Follow the checkout process to complete your order.",
  },
  {
    question: "Do you offer delivery services?",
    answer:
      "Yes, we offer furniture delivery services. Delivery availability and charges may vary depending on your location and order.",
  },
  {
    question: "Can I customize furniture?",
    answer:
      "We offer customization options on selected furniture pieces. Contact our team with your requirements, and we'll help you explore the available options.",
  },
  {
    question: "What is your return policy?",
    answer:
      "Return and exchange eligibility depends on the product and its condition. Please contact our support team for assistance with your order.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Once your order is confirmed, you can use your order details to check its status. You can also contact our support team for updates.",
  },
  {
    question: "Do you provide product installation?",
    answer:
      "Installation availability depends on the furniture product and delivery location. Please contact us before placing your order for more information.",
  },
];

const Contact = () => {
  const [activeFaq, setActiveFaq] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    orderId: "",
    message: "",
  });

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit Enquiry
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      const response = await fetch(
        `${BACKEND_URL}/api/enquiry/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to submit your enquiry"
        );
      }

      // toast.success(
      //   data.message || "Your enquiry has been submitted successfully!"
      // );

      setSubmitted(true);

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        orderId: "",
        message: "",
      });

      setTimeout(() => {
        setSubmitted(false);
      }, 5000);

    } catch (error) {
      console.error("Enquiry Submission Error:", error);

      toast.error(
        error.message || "Something went wrong. Please try again."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-page">

      {/* ================= CONTACT HERO ================= */}

      <section className="contact-hero">
        <div className="contact-hero-overlay"></div>

        <div className="contact-hero-content">
          <span className="contact-eyebrow">
            WE'RE HERE FOR YOU
          </span>

          <h1>
            We'd Love to <br />
            <span>Hear From You.</span>
          </h1>

          <p>
            Have a question, need assistance, or looking for the
            perfect furniture for your home? Let's talk.
          </p>

          <a href="#contact-form" className="contact-hero-btn">
            Get in Touch <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* ================= CONTACT INFO ================= */}

      <section className="contact-info-section">
        <div className="contact-section-heading">
          <span className="section-label">
            CONTACT INFORMATION
          </span>

          <h2>
            Let's Start a <span>Conversation.</span>
          </h2>

          <p>
            We're always happy to help you find the right solutions
            for your furniture needs.
          </p>
        </div>

        <div className="contact-info-grid">

          <div className="contact-info-card">
            <div className="contact-info-icon">
              <Phone size={24} />
            </div>

            <h3>Call Us</h3>
            <p>Have a question? Give us a call.</p>

            <a href="tel:+910000000000">
              +91 9868452501
            </a>
          </div>

          <div className="contact-info-card">
            <div className="contact-info-icon">
              <Mail size={24} />
            </div>

            <h3>Email Us</h3>
            <p>Send us your questions anytime.</p>

            <a href="mailto:hello@woody.com">
              hello@woody.com
            </a>
          </div>

          <div className="contact-info-card">
            <div className="contact-info-icon">
              <Clock size={24} />
            </div>

            <h3>Working Hours</h3>
            <p>We're available during these hours.</p>

            <strong>Mon – Sat: 10 AM – 7 PM</strong>
            <small>Sunday: Closed</small>
          </div>

          <div className="contact-info-card">
            <div className="contact-info-icon">
              <MapPin size={24} />
            </div>

            <h3>Visit Us</h3>
            <p>We'd love to welcome you.</p>

            <strong>Delhi, India</strong>
            <small>Visit us in Delhi.</small>
          </div>

        </div>
      </section>

      {/* ================= MAP & CONTACT ================= */}

      <section className="contact-location-section">

        <div className="contact-map">
          <iframe
            title="WOODY Location - Delhi"
            src="https://maps.google.com/maps?q=Delhi%2C%20India&t=&z=12&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>

        <div className="contact-location-content">
          <span className="section-label">
            COME SAY HELLO
          </span>

          <h2>
            Visit Our <span>Showroom.</span>
          </h2>

          <p>
            Experience the beauty of our furniture up close.
            Explore our designs, discover premium materials,
            and find inspiration for your dream space.
          </p>

          <div className="location-detail">
            <MapPin size={20} />

            <div>
              <strong>Our Location</strong>
              <p>Delhi, India</p>
            </div>
          </div>

          <div className="location-detail">
            <Clock size={20} />

            <div>
              <strong>Opening Hours</strong>
              <p>Monday – Saturday, 10 AM – 7 PM</p>
            </div>
          </div>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Delhi%2C+India"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-contact-link"
          >
            Get Directions <ArrowRight size={17} />
          </a>
        </div>

      </section>

      {/* ================= INQUIRY FORM ================= */}

      <section
        className="contact-form-section"
        id="contact-form"
      >

        <div className="contact-form-container">

          <div className="contact-form-left">
            <span className="section-label">
              SEND US A MESSAGE
            </span>

            <h2>
              How Can We <span>Help You?</span>
            </h2>

            <p>
              Whether you have questions about a product, need
              assistance with an order, or want to discuss a
              custom furniture idea, we're just a message away.
            </p>

            <div className="form-support-card">
              <div className="support-icon">
                <Headphones size={26} />
              </div>

              <div>
                <h4>Need Quick Assistance?</h4>
                <p>
                  Our support team is ready to help you.
                </p>
              </div>
            </div>

            <div className="form-support-card">
              <div className="support-icon">
                <MessageCircle size={26} />
              </div>

              <div>
                <h4>We're Listening</h4>
                <p>
                  Your feedback helps us serve you better.
                </p>
              </div>
            </div>

          </div>

          <div className="contact-form-right">

            {submitted && (
              <div className="form-success-message">
                <CheckCircle2 size={20} />
                Your message has been submitted successfully!
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="form-row">

                <div className="form-group">
                  <label>Full Name *</label>

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    maxLength={100}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    maxLength={150}
                  />
                </div>

              </div>

              <div className="form-row">

                <div className="form-group">
                  <label>Phone Number</label>

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength={15}
                  />
                </div>

                <div className="form-group">
                  <label>Order ID (Optional)</label>

                  <input
                    type="text"
                    name="orderId"
                    placeholder="Enter order ID"
                    value={formData.orderId}
                    onChange={handleChange}
                    maxLength={100}
                  />
                </div>

              </div>

              <div className="form-group">
                <label>Subject *</label>

                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select an inquiry type
                  </option>

                  <option value="Product Inquiry">
                    Product Inquiry
                  </option>

                  <option value="Order Support">
                    Order Support
                  </option>

                  <option value="Delivery Information">
                    Delivery Information
                  </option>

                  <option value="Return & Exchange">
                    Return & Exchange
                  </option>

                  <option value="Custom Furniture">
                    Custom Furniture
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>
              </div>

              <div className="form-group">
                <label>Your Message *</label>

                <textarea
                  name="message"
                  rows="5"
                  placeholder="Tell us how we can help..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                  maxLength={2000}
                ></textarea>
              </div>

              <button
                type="submit"
                className="contact-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  "Sending..."
                ) : (
                  <>
                    Send Message <Send size={18} />
                  </>
                )}
              </button>

              <p className="form-privacy-text">
                Your information will only be used to respond
                to your inquiry.
              </p>

            </form>

          </div>

        </div>

      </section>

      {/* ================= FAQ SECTION ================= */}

      <section className="contact-faq-section">

        <div className="contact-section-heading">
          <span className="section-label">
            GOT QUESTIONS?
          </span>

          <h2>
            Frequently Asked <span>Questions.</span>
          </h2>

          <p>
            Find answers to some of the most common questions
            about WOODY and our services.
          </p>
        </div>

        <div className="faq-container">

          {faqs.map((faq, index) => (
            <div
              className={`faq-item ${
                activeFaq === index ? "faq-active" : ""
              }`}
              key={index}
            >

              <button
                type="button"
                className="faq-question"
                onClick={() =>
                  setActiveFaq(
                    activeFaq === index ? -1 : index
                  )
                }
                aria-expanded={activeFaq === index}
              >
                <span>{faq.question}</span>
                <ChevronDown size={21} />
              </button>

              <div className="faq-answer">
                <p>{faq.answer}</p>
              </div>

            </div>
          ))}

        </div>

      </section>

    </div>
  );
};

export default Contact;
