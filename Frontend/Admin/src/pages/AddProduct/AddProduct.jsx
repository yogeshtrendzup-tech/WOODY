import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Upload, X } from "lucide-react";
import "./AddProduct.css";

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL ?? (import.meta.env.PROD ? "" : "http://localhost:8000")).replace(/\/+$/, "").replace(/^\/api$/, "");

const AddProduct = () => {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        category: "",
        room: "",
        material: "",
        price: "",
        oldPrice: "",
        discount: 0,
        rating: 0,
        reviews: 0,
        totalSales: 0,
        views: 0,
        badge: "",
        isFeatured: false,
        stock: "",
        status: "Active",
    });

    const [image, setImage] = useState(null);
    const [hoverImage, setHoverImage] = useState(null);
    const [images, setImages] = useState([]);

    const [imagePreview, setImagePreview] = useState("");
    const [hoverPreview, setHoverPreview] = useState("");
    const [imagesPreview, setImagesPreview] = useState([]);

    // Fetch Categories
    const fetchCategories = async () => {
        try {
            const response = await fetch(
                `${BACKEND_URL}/api/category/list`
            );

            const data = await response.json();

            if (data.success) {
                setCategories(data.categories || []);
            }
        } catch (error) {
            console.error("Category Fetch Error:", error);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Handle Input
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // Main Image
    const handleMainImage = (e) => {
        const file = e.target.files[0];

        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // Hover Image
    const handleHoverImage = (e) => {
        const file = e.target.files[0];

        if (file) {
            setHoverImage(file);
            setHoverPreview(URL.createObjectURL(file));
        }
    };

    // Multiple Images
    const handleMultipleImages = (e) => {
        const files = Array.from(e.target.files);

        setImages(files);
        setImagesPreview(files.map((file) => URL.createObjectURL(file)));
    };

    // Calculate Discount Automatically
    const calculateDiscount = () => {
        const price = Number(formData.price);
        const oldPrice = Number(formData.oldPrice);

        if (oldPrice > price && oldPrice > 0) {
            const discount = Math.round(
                ((oldPrice - price) / oldPrice) * 100
            );

            setFormData((prev) => ({
                ...prev,
                discount,
            }));
        }
    };

    // Submit Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) {
            alert("Please select a main product image");
            return;
        }

        if (!formData.category) {
            alert("Please select a category");
            return;
        }

        if (
            formData.oldPrice &&
            Number(formData.oldPrice) < Number(formData.price)
        ) {
            alert("Old price cannot be less than selling price");
            return;
        }

        try {
            setLoading(true);

            const token = localStorage.getItem("woody-admin-token");

            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, value);
            });

            data.append("image", image);

            if (hoverImage) {
                data.append("hoverImage", hoverImage);
            }

            images.forEach((file) => {
                data.append("images", file);
            });

            const response = await fetch(
                `${BACKEND_URL}/api/product/add`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    body: data,
                }
            );

            const result = await response.json();

            if (result.success) {
                alert("Product added successfully!");
                navigate("/manage-products");
            } else {
                alert(result.message || "Failed to add product");
            }
        } catch (error) {
            console.error("Add Product Error:", error);
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-product-page">
            <div className="add-product-header">
                <div>
                    <h1>Add New Product</h1>
                    <p>Add complete product information to your store.</p>
                </div>

                <button
                    type="button"
                    className="back-btn"
                    onClick={() => navigate("/manage-products")}
                >
                    Cancel
                </button>
            </div>

            <form onSubmit={handleSubmit} className="add-product-form">

                {/* BASIC INFORMATION */}
                <div className="form-section">
                    <h2>Basic Information</h2>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Product Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter product name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Category *</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Category</option>

                                {categories.map((category) => (
                                    <option
                                        key={category._id}
                                        value={category._id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Room</label>
                            <select
                                name="room"
                                value={formData.room}
                                onChange={handleChange}
                            >
                                <option value="">Select Room</option>
                                <option value="Living Room">Living Room</option>
                                <option value="Bedroom">Bedroom</option>
                                <option value="Office">Office</option>
                                <option value="Outdoor">Outdoor</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Material</label>
                            <input
                                type="text"
                                name="material"
                                value={formData.material}
                                onChange={handleChange}
                                placeholder="e.g. Solid Wood, Velvet"
                            />
                        </div>

                        <div className="form-group full-width">
                            <label>Description *</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Enter product description"
                                rows="5"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* PRICING */}
                <div className="form-section">
                    <h2>Pricing Information</h2>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Selling Price (₹) *</label>
                            <input
                                type="number"
                                name="price"
                                min="0"
                                value={formData.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Old Price (₹)</label>
                            <input
                                type="number"
                                name="oldPrice"
                                min="0"
                                value={formData.oldPrice}
                                onChange={handleChange}
                                onBlur={calculateDiscount}
                            />
                        </div>

                        <div className="form-group">
                            <label>Discount (%)</label>
                            <input
                                type="number"
                                name="discount"
                                min="0"
                                max="100"
                                value={formData.discount}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                {/* PRODUCT IMAGES */}
                <div className="form-section">
                    <h2>Product Images</h2>

                    <div className="image-upload-grid">

                        <div className="form-group">
                            <label>Main Image *</label>

                            <label className="image-upload-box">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Main Preview" />
                                ) : (
                                    <>
                                        <Upload size={25} />
                                        <span>Upload Main Image</span>
                                    </>
                                )}

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleMainImage}
                                    hidden
                                />
                            </label>
                        </div>

                        <div className="form-group">
                            <label>Hover Image</label>

                            <label className="image-upload-box">
                                {hoverPreview ? (
                                    <img src={hoverPreview} alt="Hover Preview" />
                                ) : (
                                    <>
                                        <Upload size={25} />
                                        <span>Upload Hover Image</span>
                                    </>
                                )}

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleHoverImage}
                                    hidden
                                />
                            </label>
                        </div>

                        <div className="form-group full-width">
                            <label>Additional Images</label>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleMultipleImages}
                            />

                            <div className="multiple-image-preview">
                                {imagesPreview.map((src, index) => (
                                    <div key={index} className="preview-item">
                                        <img src={src} alt={`Product ${index + 1}`} />

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setImages((prev) =>
                                                    prev.filter((_, i) => i !== index)
                                                );

                                                setImagesPreview((prev) =>
                                                    prev.filter((_, i) => i !== index)
                                                );
                                            }}
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                {/* INVENTORY */}
                <div className="form-section">
                    <h2>Inventory & Status</h2>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Stock Quantity *</label>
                            <input
                                type="number"
                                name="stock"
                                min="0"
                                value={formData.stock}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Product Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Badge</label>
                            <select
                                name="badge"
                                value={formData.badge}
                                onChange={handleChange}
                            >
                                <option value="">No Badge</option>
                                <option value="New">New</option>
                                <option value="Best Seller">Best Seller</option>
                                <option value="Trending">Trending</option>
                                <option value="Sale">Sale</option>
                            </select>
                        </div>

                        <div className="form-group checkbox-group">
                            <label>
                                <input
                                    type="checkbox"
                                    name="isFeatured"
                                    checked={formData.isFeatured}
                                    onChange={handleChange}
                                />
                                Featured Product
                            </label>
                        </div>
                    </div>
                </div>

                {/* PRODUCT STATISTICS */}
                <div className="form-section">
                    <h2>Product Statistics</h2>
                    <p className="section-note">
                        These values are generally managed automatically by the system.
                    </p>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Rating</label>
                            <input
                                type="number"
                                name="rating"
                                min="0"
                                max="5"
                                step="0.1"
                                value={formData.rating}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Total Reviews</label>
                            <input
                                type="number"
                                name="reviews"
                                min="0"
                                value={formData.reviews}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Total Sales</label>
                            <input
                                type="number"
                                name="totalSales"
                                min="0"
                                value={formData.totalSales}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Total Views</label>
                            <input
                                type="number"
                                name="views"
                                min="0"
                                value={formData.views}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                {/* SUBMIT */}
                <div className="form-actions">
                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={() => navigate("/manage-products")}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={loading}
                    >
                        <Plus size={18} />
                        {loading ? "Adding Product..." : "Add Product"}
                    </button>
                </div>

            </form>
        </div>
    );
};

export default AddProduct;
