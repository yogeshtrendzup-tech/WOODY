import React, { useState, useEffect, useMemo } from "react";
import {
  Package,
  ShoppingBag,
  IndianRupee,
  MessageSquare,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import "./Dashboard.css";

const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const getToken = () => localStorage.getItem("woody-admin-token");

const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${BACKEND_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

const Dashboard = () => {
   const navigate = useNavigate()
  const currentYear = new Date().getFullYear();

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalEnquiries: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);

  const [allOrders, setAllOrders] = useState([]);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // LOAD DASHBOARD DATA
  // =========================================

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          statsRes,
          productsRes,
          ordersRes,
          enquiriesRes,
        ] = await Promise.allSettled([
          apiRequest("/api/admin/order/stats"),
          apiRequest("/api/product/list"),
          apiRequest("/api/admin/order/list"),
          apiRequest("/api/enquiry/list"),
        ]);

        // PRODUCT STATISTICS
        if (
          productsRes.status === "fulfilled" &&
          productsRes.value.success
        ) {
          setStats((prev) => ({
            ...prev,
            totalProducts:
              productsRes.value.totalProducts || 0,
          }));
        }

        // ORDER STATISTICS
        if (
          statsRes.status === "fulfilled" &&
          statsRes.value.success
        ) {
          const statistics = statsRes.value.statistics || {};

          setStats((prev) => ({
            ...prev,
            totalOrders: statistics.totalOrders || 0,
            totalRevenue: statistics.totalRevenue || 0,
          }));
        }

        // ORDER DETAILS
        if (
          ordersRes.status === "fulfilled" &&
          ordersRes.value.success
        ) {
          const orders = ordersRes.value.orders || [];

          setAllOrders(orders);

          // Recent Orders
          setRecentOrders(
            orders.slice(0, 4).map((order) => ({
              id: order._id
                ? "#WD" + order._id.slice(-4).toUpperCase()
                : "#WD0000",

              customer: order.user?.name || "Unknown Customer",

              product:
                order.items?.[0]?.product?.name ||
                "Multiple Items",

              date: order.createdAt
                ? new Date(order.createdAt).toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }
                  )
                : "",

              amount:
                "₹" +
                Number(order.totalAmount || 0).toLocaleString(
                  "en-IN"
                ),

              status: order.orderStatus || "Pending",
            }))
          );
        } else if (ordersRes.status === "rejected") {
          console.error("Orders API:", ordersRes.reason);
        }

        // ENQUIRY DETAILS
        if (
          enquiriesRes.status === "fulfilled" &&
          enquiriesRes.value.success
        ) {
          const enquiries =
            enquiriesRes.value.enquiries || [];

          setStats((prev) => ({
            ...prev,
            totalEnquiries:
              enquiriesRes.value.totalEnquiries || 0,
          }));

          setRecentEnquiries(
            enquiries.slice(0, 3).map((enquiry) => ({
              name: enquiry.name || "Unknown",
              subject: enquiry.subject || "General Enquiry",

              time: enquiry.createdAt
                ? new Date(enquiry.createdAt).toLocaleString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      hour: "numeric",
                      minute: "numeric",
                    }
                  )
                : "Just now",

              status: enquiry.status || "New",
            }))
          );
        } else if (enquiriesRes.status === "rejected") {
          console.error("Enquiries API:", enquiriesRes.reason);
        }

        // Report individual API failures
        const failedRequests = [
          statsRes,
          productsRes,
          ordersRes,
          enquiriesRes,
        ].filter((result) => result.status === "rejected");

        if (failedRequests.length === 4) {
          throw new Error("Unable to load dashboard data.");
        }
      } catch (err) {
        setError(err.message || "Failed to load dashboard data");
        console.error("Dashboard Error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // =========================================
  // AVAILABLE YEARS
  // =========================================

  const availableYears = useMemo(() => {
    const years = allOrders
      .filter((order) => order.createdAt)
      .map((order) => new Date(order.createdAt).getFullYear());

    return [...new Set([currentYear, ...years])].sort(
      (a, b) => b - a
    );
  }, [allOrders, currentYear]);

  // =========================================
  // MONTHLY SALES CALCULATION
  // =========================================

  const salesData = useMemo(() => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlyRevenue = Array(12).fill(0);

    allOrders.forEach((order) => {
      if (
        order.createdAt &&
        order.paymentStatus === "Paid"
      ) {
        const date = new Date(order.createdAt);

        if (date.getFullYear() === Number(selectedYear)) {
          monthlyRevenue[date.getMonth()] += Number(
            order.totalAmount || 0
          );
        }
      }
    });

    return months.map((month, index) => ({
      month,
      value: monthlyRevenue[index],
    }));
  }, [allOrders, selectedYear]);

  // =========================================
  // DYNAMIC CHART SCALE
  // =========================================

  const maxRevenue = Math.max(
    ...salesData.map((item) => item.value),
    0
  );

  const chartMax = Math.max(
    10000,
    Math.ceil(maxRevenue / 4 / 10000) * 10000 * 4
  );

  const formatChartValue = (value) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }

    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(0)}K`;
    }

    return `₹${Math.round(value)}`;
  };

  const selectedYearRevenue = salesData.reduce(
    (total, item) => total + item.value,
    0
  );

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <div
        className="dashboard-page"
        style={{
          padding: "40px",
          textAlign: "center",
        }}
      >
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // =========================================
  // DASHBOARD UI
  // =========================================

  return (
    <div className="dashboard-page">
      {error && (
        <div
          className="add-product-error"
          style={{
            padding: "10px",
            background: "#fee2e2",
            color: "#991b1b",
            borderRadius: "6px",
            marginBottom: "16px",
          }}
        >
          {error}
        </div>
      )}

      {/* ================= WELCOME ================= */}

      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-subtitle">
            OVERVIEW
          </span>

          <h1>Welcome Back, Admin!</h1>

          <p>
            Here's what's happening with your WOODY store
            today.
          </p>
        </div>

        <div className="dashboard-date">
          <Clock size={17} />

          <span>
            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* ================= STATISTICS ================= */}

      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="stat-card-top">
            <div className="stat-icon">
              <Package size={22} />
            </div>
          </div>

          <div className="stat-card-info">
            <h3>{stats.totalProducts}</h3>
            <p>Total Products</p>
          </div>

          <span className="stat-comparison">
            Products in your store
          </span>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-card-top">
            <div className="stat-icon">
              <ShoppingBag size={22} />
            </div>
          </div>

          <div className="stat-card-info">
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>

          <span className="stat-comparison">
            Orders received
          </span>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-card-top">
            <div className="stat-icon">
              <IndianRupee size={22} />
            </div>
          </div>

          <div className="stat-card-info">
            <h3>
              ₹
              {Number(stats.totalRevenue).toLocaleString(
                "en-IN"
              )}
            </h3>

            <p>Total Revenue</p>
          </div>

          <span className="stat-comparison">
            Revenue reported by order statistics API
          </span>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-card-top">
            <div className="stat-icon">
              <MessageSquare size={22} />
            </div>
          </div>

          <div className="stat-card-info">
            <h3>{stats.totalEnquiries}</h3>
            <p>Total Enquiries</p>
          </div>

          <span className="stat-comparison">
            Customer enquiries received
          </span>
        </div>
      </div>

      {/* ================= SALES OVERVIEW ================= */}

      <div className="dashboard-chart-card">
        <div className="dashboard-section-heading">
          <div>
            <h2>Sales Overview</h2>
            <p>
              Monthly revenue from successful payments
            </p>
          </div>

          <select
            value={selectedYear}
            onChange={(e) =>
              setSelectedYear(Number(e.target.value))
            }
            aria-label="Select sales year"
          >
            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="sales-chart">
          {/* Y AXIS */}

          <div className="chart-y-axis">
            {[4, 3, 2, 1, 0].map((step) => (
              <span key={step}>
                {formatChartValue((chartMax / 4) * step)}
              </span>
            ))}
          </div>

          {/* CHART CONTENT */}

          <div className="chart-content">
            <div className="chart-grid-lines">
              {[1, 2, 3, 4, 5].map((line) => (
                <span key={line}></span>
              ))}
            </div>

            <div className="chart-bars">
              {salesData.map((item) => {
                const barHeight =
                  (item.value / chartMax) * 100;

                return (
                  <div
                    className="chart-bar-group"
                    key={item.month}
                  >
                    <div
                      className="chart-bar"
                      style={{
                        height: `${barHeight}%`,
                        minHeight:
                          item.value > 0 ? "4px" : "0",
                      }}
                      title={`${item.month} ${selectedYear}: ₹${item.value.toLocaleString(
                        "en-IN"
                      )}`}
                    ></div>

                    <span>{item.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* SALES FOOTER */}

        <div className="sales-chart-footer">
          <div>
            <span>
              Total Revenue ({selectedYear})
            </span>

            <h3>
              ₹
              {selectedYearRevenue.toLocaleString(
                "en-IN"
              )}
            </h3>
          </div>

          <span className="sales-chart-note">
            Based on paid orders
          </span>
        </div>
      </div>

      {/* ================= RECENT ORDERS ================= */}

      <div className="dashboard-table-card">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Orders</h2>
            <p>
              Latest orders placed by your customers
            </p>
          </div>

          <button
           onClick={() => navigate("/manage-orders")}
           className="dashboard-view-btn">
            View All <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id">
                      {order.id}
                    </td>

                    <td>{order.customer}</td>
                    <td>{order.product}</td>
                    <td>{order.date}</td>

                    <td className="order-amount">
                      {order.amount}
                    </td>

                    <td>
                      <span
                        className={`order-status ${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      textAlign: "center",
                      padding: "20px",
                    }}
                  >
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= RECENT ENQUIRIES ================= */}

      <div className="dashboard-enquiry-card">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Enquiries</h2>
            <p>
              Latest messages from customers
            </p>
          </div>

          <button className="dashboard-view-btn" onClick={() => navigate("/manage-enquiries")}>
            View All <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="enquiry-list">
          {recentEnquiries.length > 0 ? (
            recentEnquiries.map((item, index) => (
              <div
                className="enquiry-item"
                key={index}
              >
                <div className="enquiry-avatar">
                  {item.name.charAt(0).toUpperCase()}
                </div>

                <div className="enquiry-info">
                  <h4>{item.name}</h4>
                  <p>{item.subject}</p>
                  <span>{item.time}</span>
                </div>

                <span
                  className={`enquiry-status ${item.status.toLowerCase()}`}
                >
                  {item.status}
                </span>
              </div>
            ))
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "20px",
                color: "#666",
              }}
            >
              No enquiries found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;