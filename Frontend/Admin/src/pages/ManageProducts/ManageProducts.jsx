import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Package,
  Filter,
  X,
} from "lucide-react";

import "./ManageProducts.css";

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  // Load categories and products
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const [catRes, prodRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/category/list`),
          fetch(`${BACKEND_URL}/api/product/list`),
        ]);
        const catData = await catRes.json();
        const prodData = await prodRes.json();

        if (catData.success) {
          setCategories(catData.categories || []);
        }

        if (prodData.success) {
          setProducts(
            prodData.products.map((p) => ({
              ...p,
              id: p._id,
              categoryId: p.category?._id || p.category || "",
              category: p.category?.name || p.category || "",
              status:
                p.status || (p.stock > 0 ? "Active" : "Out of Stock"),
            }))
          );
        }
      } catch (err) {
        setError(err.message || "Failed to load products");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" || product.category === categoryFilter;

    const matchesStatus =
      statusFilter === "All" || product.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Delete product
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await apiRequest(`/api/product/delete/${id}`, {
        method: "DELETE",
      });
      setProducts((prev) => prev.filter((product) => product._id !== id));
      setError("");
    } catch (err) {
      setError(err.message || "Failed to delete product");
    }
  };

  // Open edit modal
  const handleEdit = (product) => {
    setEditingProduct({ ...product });
    setError("");
  };

  // Update product via backend API
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    try {
      const formData = new FormData();
      formData.append("name", editingProduct.name);
      formData.append("category", editingProduct.categoryId);
      formData.append("price", String(editingProduct.price));
      formData.append("stock", String(editingProduct.stock));
      formData.append("status", editingProduct.status);

      const token = getToken();
      const response = await fetch(
        `${BACKEND_URL}/api/product/update/${editingProduct._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update product");
      }

      // Refresh product list to reflect changes
      const prodRes = await fetch(`${BACKEND_URL}/api/product/list`);
      const prodData = await prodRes.json();
      if (prodData.success) {
        setProducts(
          prodData.products.map((p) => ({
            ...p,
            id: p._id,
            categoryId: p.category?._id || p.category || "",
            category: p.category?.name || p.category || "",
            status:
              p.status || (p.stock > 0 ? "Active" : "Out of Stock"),
          }))
        );
      }

      setEditingProduct(null);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to update product");
    }
  };

  // Product statistics
  const totalProducts = products.length;
  const activeProducts = products.filter(
    (product) => product.status === "Active"
  ).length;
  const outOfStock = products.filter(
    (product) => product.status === "Out of Stock"
  ).length;
  const lowStock = products.filter(
    (product) => product.status === "Low Stock"
  ).length;

  const categoryOptions = ["All", ...categories.map((c) => c.name)];

  return (
    <div className="manage-products-page">

      {loading ? (
        <div className="manage-products-page" style={{ padding: "40px", textAlign: "center" }}>
          <p>Loading products...</p>
        </div>
      ) : (
        <>
          {/* PAGE HEADER */}
          <div className="products-page-header">
            <div>
              <h1>Manage Products</h1>
              <p>Manage and organize your furniture inventory.</p>
            </div>

            <Link to="/add-product" className="add-product-btn">
              <Plus size={19} />
              Add New Product
            </Link>
          </div>

          {error && <div className="add-product-error" style={{ marginBottom: "16px" }}>{error}</div>}

          {/* STATISTICS */}
          <div className="product-stats">

            <div className="product-stat-card">
              <div className="product-stat-icon total">
                <Package size={22} />
              </div>
              <div>
                <p>Total Products</p>
                <h3>{totalProducts}</h3>
              </div>
            </div>

            <div className="product-stat-card">
              <div className="product-stat-icon active">
                <Package size={22} />
              </div>
              <div>
                <p>Active Products</p>
                <h3>{activeProducts}</h3>
              </div>
            </div>

            <div className="product-stat-card">
              <div className="product-stat-icon low">
                <Package size={22} />
              </div>
              <div>
                <p>Low Stock</p>
                <h3>{lowStock}</h3>
              </div>
            </div>

            <div className="product-stat-card">
              <div className="product-stat-icon out">
                <Package size={22} />
              </div>
              <div>
                <p>Out of Stock</p>
                <h3>{outOfStock}</h3>
              </div>
            </div>

          </div>

          {/* PRODUCTS TABLE */}
          <div className="products-table-container">

            {/* TABLE HEADER */}
            <div className="products-table-header">
              <div>
                <h2>All Products</h2>
                <p>View and manage your store products.</p>
              </div>

              <span className="products-count">
                {filteredProducts.length} Products
              </span>
            </div>

            {/* FILTERS */}
            <div className="products-filters">

              <div className="products-search">
                <Search size={19} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="products-filter-select">
                <Filter size={17} />

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "All" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="products-filter-select">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                
                </select>
              </div>

            </div>

            {/* TABLE */}
            <div className="products-table-wrapper">
              <table className="products-table">

                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <tr key={product._id}>

                        <td>
                          <div className="product-info">
                            <img
                              src={product.image}
                              alt={product.name}
                            />
                            <span>{product.name}</span>
                          </div>
                        </td>

                        <td>{product.category}</td>

                        <td className="product-price">
                          ₹{product.price.toLocaleString("en-IN")}
                        </td>

                        <td>{product.stock} Units</td>

                        <td>
                          <span
                            className={`product-status ${product.status
                              .toLowerCase()
                              .replaceAll(" ", "-")}`}
                          >
                            {product.status}
                          </span>
                        </td>

                        <td>
                          <div className="product-actions">

                            <button
                              className="edit-product-btn"
                              title="Edit Product"
                              onClick={() => handleEdit(product)}
                            >
                              <Edit size={17} />
                            </button>

                            <button
                              className="delete-product-btn"
                              title="Delete Product"
                              onClick={() => handleDelete(product._id)}
                            >
                              <Trash2 size={17} />
                            </button>

                          </div>
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6">
                        <div className="no-products">
                          <Package size={35} />
                          <h3>No Products Found</h3>
                          <p>Try changing your search or filters.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>

          </div>

        </>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="edit-product-overlay">

          <div className="edit-product-modal">

            <div className="edit-modal-header">
              <div>
                <h2>Edit Product</h2>
                <p>Update your product information.</p>
              </div>

              <button
                className="close-edit-modal"
                onClick={() => setEditingProduct(null)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleUpdate}>

              <label>Product Name</label>
              <input
                type="text"
                value={editingProduct.name}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    name: e.target.value,
                  })}
                required
              />

              <label>Category</label>
              <select
                value={editingProduct.categoryId}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    categoryId: e.target.value,
                  })}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <label>Price (₹)</label>
              <input
                type="number"
                min="0"
                value={editingProduct.price}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    price: e.target.value,
                  })}
                required
              />

              <label>Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={editingProduct.stock}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    stock: e.target.value,
                  })}
                required
              />

              <label>Status</label>
              <select
                value={editingProduct.status}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    status: e.target.value,
                  })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                
              </select>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-edit-btn">
                  Save Changes
                </button>
              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
};

export default ManageProducts;
