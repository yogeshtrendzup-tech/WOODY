import React from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import ManageProducts from "./pages/ManageProducts/ManageProducts";
import AddProduct from "./pages/AddProduct/AddProduct";
import ManageOrders from "./pages/ManageOrders/ManageOrders";
import ManageEnquiries from "./pages/ManageEnquiries/ManageEnquiries";

import AdminLayout from "./components/Layout/AdminLayout";

const ProtectedRoute = () => {
  const isLoggedIn = localStorage.getItem("woody-admin-login");
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
       <Route path="/manage-products" element={<ManageProducts />} />
          <Route path="/add-product" element={<AddProduct />} />
         <Route path="/manage-orders" element={<ManageOrders />} />
          <Route path="/manage-enquiries" element={<ManageEnquiries />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<h2>404 - Page Not Found</h2>} />
    </Routes>
  );
};

export default App;