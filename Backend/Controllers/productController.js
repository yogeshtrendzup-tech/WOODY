    import mongoose from "mongoose";

import Product from "../Models/productModel.js";
import Category from "../Models/categoryModel.js";

import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import deleteFromCloudinary from "../utils/deleteFromCloudinary.js";


// ================= ADD PRODUCT =================

const addProduct = async (req, res) => {
    try {
        const {
            name,
            room,
            category,
            price,
            oldPrice,
            rating,
            reviews,
            badge,
            description,
            stock,
            material,
            isFeatured
        } = req.body;

        // Validate required fields
        if (!name || !category || price === undefined || !description) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing"
            });
        }

        // Validate category ID
        if (!mongoose.isValidObjectId(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        // Check category exists and is active
        const existingCategory = await Category.findOne({
            _id: category,
            status: "Active"
        });

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found or inactive"
            });
        }

        // Validate main image
        if (!req.files?.image?.[0]) {
            return res.status(400).json({
                success: false,
                message: "Main product image is required"
            });
        }

        // Upload main image
        const mainImage = await uploadToCloudinary(
            req.files.image[0].buffer
        );

        // Upload hover image
        let hoverImage = "";

        if (req.files.hoverImage?.[0]) {
            const uploadedHover = await uploadToCloudinary(
                req.files.hoverImage[0].buffer
            );

            hoverImage = uploadedHover.secure_url;
        }

        // Upload gallery images
        let galleryImages = [];

        if (req.files.images?.length) {
            const uploadedImages = await Promise.all(
                req.files.images.map(file =>
                    uploadToCloudinary(file.buffer)
                )
            );

            galleryImages = uploadedImages.map(
                item => item.secure_url
            );
        }

        const productPrice = Number(price);
        const originalPrice = Number(oldPrice) || 0;

        if (!Number.isFinite(productPrice) || productPrice < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product price"
            });
        }

        const discount =
            originalPrice > productPrice
                ? Math.round(
                    ((originalPrice - productPrice) / originalPrice) * 100
                )
                : 0;

        const product = await Product.create({
            name,
            room: room || "",
            category: existingCategory._id,
            price: productPrice,
            oldPrice: originalPrice,
            discount,
            rating: Number(rating) || 0,
            reviews: Number(reviews) || 0,
            badge: badge || "",
            image: mainImage.secure_url,
            hoverImage,
            images: galleryImages,
            description,
            stock: Number(stock) || 0,
            material: material || "",
            isFeatured: isFeatured === "true" || isFeatured === true
        });

        await product.populate("category", "name slug");

        return res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });

    } catch (error) {
        console.log("Add Product Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ================= GET ALL PRODUCTS =================

const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find()
            .populate("category", "name slug image")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        console.log("Get Products Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ================= GET SINGLE PRODUCT =================

const getSingleProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id)
            .populate("category", "name slug image");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        console.log("Get Single Product Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ================= UPDATE PRODUCT =================

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const {
            name,
            room,
            category,
            price,
            oldPrice,
            rating,
            reviews,
            badge,
            description,
            stock,
            material,
            status,
            isFeatured
        } = req.body || {};

        const updateData = {};

        if (name !== undefined) updateData.name = name;
        if (room !== undefined) updateData.room = room;
        if (badge !== undefined) updateData.badge = badge;
        if (description !== undefined) updateData.description = description;
        if (material !== undefined) updateData.material = material;
        if (status !== undefined) updateData.status = status;

        // Validate and update category
        if (category !== undefined) {

            if (!mongoose.isValidObjectId(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            const existingCategory = await Category.findOne({
                _id: category,
                status: "Active"
            });

            if (!existingCategory) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found or inactive"
                });
            }

            updateData.category = existingCategory._id;
        }

        // Update numeric fields
        if (price !== undefined) {
            updateData.price = Number(price);
        }

        if (oldPrice !== undefined) {
            updateData.oldPrice = Number(oldPrice);
        }

        if (rating !== undefined) {
            updateData.rating = Number(rating);
        }

        if (reviews !== undefined) {
            updateData.reviews = Number(reviews);
        }

        if (stock !== undefined) {
            updateData.stock = Number(stock);
        }

        if (isFeatured !== undefined) {
            updateData.isFeatured =
                isFeatured === "true" || isFeatured === true;
        }

        // Calculate discount
        const finalPrice =
            price !== undefined ? Number(price) : product.price;

        const finalOldPrice =
            oldPrice !== undefined ? Number(oldPrice) : product.oldPrice;

        if (price !== undefined || oldPrice !== undefined) {
            updateData.discount =
                finalOldPrice > finalPrice && finalOldPrice > 0
                    ? Math.round(
                        ((finalOldPrice - finalPrice) / finalOldPrice) * 100
                    )
                    : 0;
        }

        // Store old images
        const oldImages = [
            product.image,
            product.hoverImage,
            ...(product.images || [])
        ].filter(Boolean);

        // Upload new main image
        if (req.files?.image?.[0]) {
            const result = await uploadToCloudinary(
                req.files.image[0].buffer
            );

            updateData.image = result.secure_url;
        }

        // Upload new hover image
        if (req.files?.hoverImage?.[0]) {
            const result = await uploadToCloudinary(
                req.files.hoverImage[0].buffer
            );

            updateData.hoverImage = result.secure_url;
        }

        // Upload gallery images
        if (req.files?.images?.length) {
            const uploadedImages = await Promise.all(
                req.files.images.map(file =>
                    uploadToCloudinary(file.buffer)
                )
            );

            updateData.images = uploadedImages.map(
                image => image.secure_url
            );
        }

        // Update MongoDB
        Object.assign(product, updateData);

        await product.save();

        // Collect current images
        const currentImages = [
            product.image,
            product.hoverImage,
            ...(product.images || [])
        ].filter(Boolean);

        // Find images no longer used
        const imagesToDelete = [
            ...new Set(
                oldImages.filter(image => !currentImages.includes(image))
            )
        ];

        // Delete old Cloudinary images
        const cleanupResults = await Promise.allSettled(
            imagesToDelete.map(image => deleteFromCloudinary(image))
        );

        const failedDeletes = cleanupResults.filter(
            result => result.status === "rejected"
        );

        await product.populate("category", "name slug image");

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product,
            cloudinaryCleanup: {
                deleted: cleanupResults.length - failedDeletes.length,
                failed: failedDeletes.length
            }
        });

    } catch (error) {
        console.log("Update Product Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ================= DELETE PRODUCT =================

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const images = [
            product.image,
            product.hoverImage,
            ...(product.images || [])
        ].filter(Boolean);

        await Product.findByIdAndDelete(id);

        const results = await Promise.allSettled(
            images.map(image => deleteFromCloudinary(image))
        );

        const failedDeletes = results.filter(
            result => result.status === "rejected"
        );

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
            cloudinaryCleanup: {
                totalImages: images.length,
                deleted: results.length - failedDeletes.length,
                failed: failedDeletes.length
            }
        });

    } catch (error) {
        console.log("Delete Product Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export {
    addProduct,
    getAllProducts,
    getSingleProduct,
    updateProduct,
    deleteProduct
};