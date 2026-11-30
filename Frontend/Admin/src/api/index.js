const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const getToken = () => {
  return localStorage.getItem("woody-admin-token");
};

const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${BACKEND_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// ======================================
// ENQUIRIES API
// ======================================
export const fetchEnquiries = () => apiRequest("/api/enquiry/list");

export const updateEnquiryStatusApi = (id, status) =>
  apiRequest(`/api/enquiry/update-status/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });

// ======================================
// ORDERS API
// ======================================
export const fetchOrders = () => apiRequest("/api/admin/order/list");

export const fetchOrderStats = () => apiRequest("/api/admin/order/stats");

export const updateOrderStatusApi = (orderId, orderStatus) =>
  apiRequest(`/api/admin/order/update-status/${orderId}`, {
    method: "PUT",
    body: JSON.stringify({ orderStatus }),
  });

export const updateOrderPaymentStatusApi = (orderId, paymentStatus) =>
  apiRequest(`/api/admin/order/update-payment/${orderId}`, {
    method: "PUT",
    body: JSON.stringify({ paymentStatus }),
  });