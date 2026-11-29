import React, { useState, useEffect } from "react";
import {
  Search,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  Eye,
  X,
  Package,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
} from "lucide-react";

import "./ManageOrders.css";
import {
  fetchOrders,
  fetchOrderStats,
  updateOrderStatusApi,
  updateOrderPaymentStatusApi,
} from "../../api/index";

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    deliveredOrders: 0,
  });

  // Fetch orders and stats from backend
  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const [ordersData, statsData] = await Promise.all([
          fetchOrders(),
          fetchOrderStats(),
        ]);

        const mappedOrders = ordersData.orders.map((order) => ({
          id: order._id,
          customer: order.user?.name || "",
          email: order.user?.email || "",
          phone: order.user?.phone || "",
          date: order.createdAt ? order.createdAt.split("T")[0] : "",
          items: (order.items || []).map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            image: item.image,
          })),
          total: order.totalAmount,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          orderStatus: order.orderStatus,
          address: order.shippingAddress?.address || "",
        }));

        setOrders(mappedOrders);
        setStats({
          totalOrders: statsData.statistics.totalOrders,
          pendingOrders: statsData.statistics.pendingOrders,
          processingOrders: statsData.statistics.processingOrders,
          deliveredOrders: statsData.statistics.deliveredOrders,
        });
      } catch (err) {
        setError(err.message);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  // Search and filter
  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      order.id.toLowerCase().includes(search) ||
      order.customer.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      order.orderStatus === statusFilter;

    const matchesPayment =
      paymentFilter === "All" ||
      order.paymentStatus === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Update order status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatusApi(orderId, newStatus);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, orderStatus: newStatus }
            : order
        )
      );

      setSelectedOrder((prev) =>
        prev && prev.id === orderId
          ? { ...prev, orderStatus: newStatus }
          : prev
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Update payment status
  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    try {
      await updateOrderPaymentStatusApi(orderId, newPaymentStatus);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, paymentStatus: newPaymentStatus }
            : order
        )
      );

      setSelectedOrder((prev) =>
        prev && prev.id === orderId
          ? { ...prev, paymentStatus: newPaymentStatus }
          : prev
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Statistics from backend
  const { totalOrders, pendingOrders, processingOrders, deliveredOrders } = stats;

  const formatDate = (date) =>
    new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="manage-orders-page">
      {loading && (
        <div className="order-loading">
          <ShoppingBag size={30} />
          <h3>Loading orders...</h3>
        </div>
      )}

      {error && !loading && (
        <div className="order-error">
          <ShoppingBag size={30} />
          <h3>Failed to load orders</h3>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* PAGE HEADER */}
      <div className="orders-page-header">
        <div>
          <h1>Manage Orders</h1>
          <p>Track, manage and update customer orders.</p>
        </div>
      </div>

      {/* ORDER STATISTICS */}
      <div className="orders-stats">

        <div className="order-stat-card">
          <div className="order-stat-icon total">
            <ShoppingBag size={22} />
          </div>
          <div>
            <p>Total Orders</p>
            <h3>{totalOrders}</h3>
          </div>
        </div>

        <div className="order-stat-card">
          <div className="order-stat-icon pending">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending Orders</p>
            <h3>{pendingOrders}</h3>
          </div>
        </div>

        <div className="order-stat-card">
          <div className="order-stat-icon processing">
            <Package size={22} />
          </div>
          <div>
            <p>Processing</p>
            <h3>{processingOrders}</h3>
          </div>
        </div>

        <div className="order-stat-card">
          <div className="order-stat-icon delivered">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Delivered</p>
            <h3>{deliveredOrders}</h3>
          </div>
        </div>

      </div>

      {/* ORDERS TABLE */}
      <div className="orders-table-container">

        <div className="orders-table-header">
          <div>
            <h2>All Orders</h2>
            <p>View and manage your customer orders.</p>
          </div>

          <span className="orders-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="orders-filters">

          <div className="orders-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search order ID or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Order Status</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          >
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Refunded">Refunded</option>
          </select>

        </div>

        {/* TABLE */}
        <div className="orders-table-wrapper">

          <table className="orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total Amount</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id}>

                    <td className="order-id">
                      #{order.id}
                    </td>

                    <td>
                      <div className="order-customer">
                        <div className="customer-avatar">
                          {order.customer.charAt(0)}
                        </div>

                        <span>{order.customer}</span>
                      </div>
                    </td>

                    <td>{formatDate(order.date)}</td>

                    <td className="order-amount">
                      ₹{order.total.toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span
                        className={`payment-badge ${order.paymentStatus.toLowerCase()}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`order-status-badge ${order.orderStatus.toLowerCase()}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-order-btn"
                        onClick={() => setSelectedOrder(order)}
                        title="View Order"
                      >
                        <Eye size={17} />
                      </button>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="no-orders">
                      <ShoppingBag size={35} />
                      <h3>No Orders Found</h3>
                      <p>Try changing your search or filters.</p>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >

          <div
            className="order-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="order-modal-header">

              <div>
                <h2>Order Details</h2>
                <p>Order #{selectedOrder.id}</p>
              </div>

              <button
                className="close-order-modal"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={21} />
              </button>

            </div>

            {/* CUSTOMER DETAILS */}
            <div className="order-detail-section">

              <h3>Customer Information</h3>

              <div className="order-customer-detail">
                <div>
                  <UserIcon />
                  <span>{selectedOrder.customer}</span>
                </div>

                <div>
                  <Mail size={17} />
                  <span>{selectedOrder.email}</span>
                </div>

                <div>
                  <Phone size={17} />
                  <span>{selectedOrder.phone}</span>
                </div>

                <div>
                  <MapPin size={17} />
                  <span>{selectedOrder.address}</span>
                </div>

                <div>
                  <CalendarDays size={17} />
                  <span>{formatDate(selectedOrder.date)}</span>
                </div>
              </div>

            </div>

            {/* PRODUCT DETAILS */}
            <div className="order-detail-section">

              <h3>Ordered Products</h3>

              <div className="ordered-products-list">

                {selectedOrder.items.map((item, index) => (
                  <div className="ordered-product" key={index}>

                    <img src={item.image} alt={item.name} />

                    <div className="ordered-product-info">
                      <h4>{item.name}</h4>
                      <p>Quantity: {item.quantity}</p>
                    </div>

                    <strong>
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </strong>

                  </div>
                ))}

              </div>

            </div>

            {/* PAYMENT DETAILS */}
            <div className="order-payment-details">

              <div>
                <span>Payment Method</span>
                <strong>{selectedOrder.paymentMethod}</strong>
              </div>

              <div>
                <span>Payment Status</span>
                <select
                  value={selectedOrder.paymentStatus}
                  onChange={(e) =>
                    handlePaymentStatusChange(
                      selectedOrder.id,
                      e.target.value
                    )
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              <div className="order-total-row">
                <span>Total Amount</span>
                <strong>
                  ₹{selectedOrder.total.toLocaleString("en-IN")}
                </strong>
              </div>

            </div>

            {/* UPDATE STATUS */}
            <div className="update-order-status">

              <label htmlFor="order-status">
                Update Order Status
              </label>

              <select
                id="order-status"
                value={selectedOrder.orderStatus}
                onChange={(e) =>
                  handleStatusChange(
                    selectedOrder.id,
                    e.target.value
                  )
                }
                disabled={selectedOrder.orderStatus === "Cancelled"}
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              {selectedOrder.orderStatus === "Cancelled" && (
                <p className="cancelled-order-note">
                  This order is cancelled and cannot be updated.
                </p>
              )}

            </div>

            <button
              className="close-order-details-btn"
              onClick={() => setSelectedOrder(null)}
            >
              Close Details
            </button>

          </div>

        </div>
      )}
      </>
      )}
    </div>
  );
};

// Small helper for customer icon
const UserIcon = () => (
  <span className="order-user-icon">👤</span>
);

export default ManageOrders;