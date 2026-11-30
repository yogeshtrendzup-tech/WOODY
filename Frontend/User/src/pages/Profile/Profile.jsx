import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  Package,
  LogOut,
  Edit,
  X,
  Save,
  ShoppingBag,
  Calendar,
  MapPin,
  CreditCard,
  Eye,
  RefreshCw
} from "lucide-react";

import { toast } from "react-toastify";
import "./Profile.css";

const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const Profile = () => {
  const navigate = useNavigate();

  const token = localStorage.getItem("woody-token");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("woody-user") || "null");
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("profile");
  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || ""
  });

  // ================= FETCH USER ORDERS =================

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/order/my-orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        toast.error("Please login again.");
        handleLogout();
        return;
      }

      if (data.success) {
        setOrders(data.orders || []);
      } else {
        toast.error(data.message || "Unable to fetch orders.");
      }
    } catch (error) {
      console.error("Fetch Orders Error:", error);
      toast.error("Server error while fetching orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/auth");
      return;
    }

    fetchOrders();
  }, []);

  // ================= UPDATE PROFILE =================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/user/update-profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (data.success) {
        setUser(data.user);

        localStorage.setItem(
          "woody-user",
          JSON.stringify(data.user)
        );

        setEditing(false);

        toast.success("Profile updated successfully!");
      } else {
        toast.error(data.message || "Profile update failed.");
      }
    } catch (error) {
      console.error("Update Profile Error:", error);
      toast.error("Server error.");
    } finally {
      setSaving(false);
    }
  };

  // ================= CANCEL ORDER =================

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/order/cancel/${orderId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success("Order cancelled successfully!");
        fetchOrders();
      } else {
        toast.error(data.message || "Unable to cancel order.");
      }
    } catch (error) {
      console.error("Cancel Order Error:", error);
      toast.error("Server error.");
    }
  };

  // ================= LOGOUT =================

  const handleLogout = () => {
    localStorage.removeItem("woody-token");
    localStorage.removeItem("woody-user");

    window.dispatchEvent(new Event("woody-auth-change"));

    toast.success("Logged out successfully!");

    navigate("/");
  };

  // ================= HELPERS =================

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase() || "pending";
  };

  if (!user) {
    return null;
  }

  return (
    <section className="profile-page">

      <div className="profile-wrapper">

        {/* PAGE HEADER */}

        <div className="profile-page-header">
          <div>
            <span className="profile-eyebrow">MY ACCOUNT</span>
            <h1>Welcome, {user.name}</h1>
            <p>Manage your account and track your orders.</p>
          </div>

          <button
            className="profile-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* PROFILE TABS */}

        <div className="profile-tabs">

          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            <UserRound size={18} />
            My Profile
          </button>

          <button
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => setActiveTab("orders")}
          >
            <Package size={18} />
            My Orders ({orders.length})
          </button>

        </div>

        {/* PROFILE SECTION */}

        {activeTab === "profile" && (

          <div className="profile-content">

            <div className="profile-section-heading">
              <div>
                <h2>Personal Information</h2>
                <p>Manage your personal details.</p>
              </div>

              {!editing && (
                <button
                  className="edit-profile-btn"
                  onClick={() => setEditing(true)}
                >
                  <Edit size={17} />
                  Edit Profile
                </button>
              )}
            </div>

            <form onSubmit={handleUpdateProfile}>

              <div className="profile-form-grid">

                <div className="profile-form-group">
                  <label>Full Name</label>

                  <div className="profile-input">
                    <UserRound size={19} />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label>Email Address</label>

                  <div className="profile-input">
                    <Mail size={19} />

                    <input
                      type="email"
                      value={user.email || ""}
                      disabled
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label>Phone Number</label>

                  <div className="profile-input">
                    <Phone size={19} />

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!editing}
                    />
                  </div>
                </div>

              </div>

              {editing && (
                <div className="profile-form-actions">

                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={() => {
                      setFormData({
                        name: user.name || "",
                        phone: user.phone || ""
                      });
                      setEditing(false);
                    }}
                  >
                    <X size={17} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-btn"
                    disabled={saving}
                  >
                    <Save size={17} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                </div>
              )}

            </form>

          </div>
        )}

        {/* ORDERS SECTION */}

        {activeTab === "orders" && (

          <div className="orders-content">

            <div className="profile-section-heading">
              <div>
                <h2>My Orders</h2>
                <p>View and track your purchases.</p>
              </div>

              <button
                className="refresh-orders-btn"
                onClick={fetchOrders}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {loading ? (

              <div className="orders-message">
                Loading your orders...
              </div>

            ) : orders.length === 0 ? (

              <div className="empty-orders">
                <ShoppingBag size={55} />

                <h3>No Orders Yet</h3>

                <p>
                  You haven't placed any orders yet.
                  Start shopping to see your orders here.
                </p>

                <button onClick={() => navigate("/collections")}>
                  Start Shopping
                </button>
              </div>

            ) : (

              <div className="orders-list">

                {orders.map((order) => (

                  <div className="order-card" key={order._id}>

                    <div className="order-card-header">

                      <div>
                        <span className="order-label">ORDER ID</span>
                        <h3>#{order._id.slice(-8).toUpperCase()}</h3>
                      </div>

                      <span
                        className={`order-status ${getStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>

                    </div>

                    <div className="order-meta">

                      <span>
                        <Calendar size={16} />
                        {formatDate(order.createdAt)}
                      </span>

                      <span>
                        <CreditCard size={16} />
                        {order.paymentMethod}
                      </span>

                    </div>

                    <div className="order-products">

                      {order.items.map((item, index) => (

                        <div
                          className="order-product"
                          key={item._id || index}
                        >

                          <img
                            src={
                              item.image ||
                              item.product?.image ||
                              "/placeholder.png"
                            }
                            alt={item.name}
                          />

                          <div>
                            <h4>{item.name}</h4>
                            <p>
                              Quantity: {item.quantity}
                            </p>
                            <span>
                              ₹{item.price.toLocaleString("en-IN")}
                            </span>
                          </div>

                        </div>

                      ))}

                    </div>

                    <div className="order-card-footer">

                      <div>
                        <span>Payment Status</span>

                        <strong
                          className={`payment-status ${getStatusClass(
                            order.paymentStatus
                          )}`}
                        >
                          {order.paymentStatus}
                        </strong>
                      </div>

                      <div className="order-total">
                        <span>Total Amount</span>
                        <h3>
                          ₹{order.totalAmount.toLocaleString("en-IN")}
                        </h3>
                      </div>

                    </div>

                    <div className="order-card-actions">

                      {/* <button
                        className="view-order-btn"
                        onClick={() =>
                          navigate(`/profile/order/${order._id}`)
                        }
                      >
                        <Eye size={17} />
                        View Details
                      </button> */}

                      {["Pending", "Confirmed"].includes(
                        order.orderStatus
                      ) && (

                        <button
                          className="cancel-order-btn"
                          onClick={() => handleCancelOrder(order._id)}
                        >
                          Cancel Order
                        </button>

                      )}

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>
        )}

      </div>

    </section>
  );
};

export default Profile;