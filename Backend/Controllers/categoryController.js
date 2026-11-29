import Category from "../Models/categoryModel.js";
import Product from "../Models/productModel.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import deleteFromCloudinary from "../utils/deleteFromCloudinary.js";

// Generate URL-friendly slug
const generateSlug = (name) => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};


// ADD CATEGORY
const addCategory = async (req, res) => {
    try {
        const { name, description, status } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Category image is required"
            });
        }

        const slug = generateSlug(name);

        const existingCategory = await Category.findOne({
            $or: [
                { name: name.trim() },
                { slug }
            ]
        });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        const uploadedImage = await uploadToCloudinary(req.file.buffer);

        const category = await Category.create({
            name: name.trim(),
            slug,
            description: description || "",
            image: uploadedImage.secure_url,
            status: status || "Active"
        });

        return res.status(201).json({
            success: true,
            message: "Category added successfully",
            category
        });

    } catch (error) {
        console.log("Add Category Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL CATEGORIES
const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            totalCategories: categories.length,
            categories
        });

    } catch (error) {
        console.log("Get Categories Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE CATEGORY
const getSingleCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.status(200).json({
            success: true,
            category
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE CATEGORY
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, status } = req.body;

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const updateData = {};

        // Update name and slug
        if (name !== undefined) {
            const trimmedName = name.trim();

            if (!trimmedName) {
                return res.status(400).json({
                    success: false,
                    message: "Category name cannot be empty"
                });
            }

            const slug = generateSlug(trimmedName);

            const existingCategory = await Category.findOne({
                _id: { $ne: id },
                $or: [
                    { name: trimmedName },
                    { slug }
                ]
            });

            if (existingCategory) {
                return res.status(409).json({
                    success: false,
                    message: "Category already exists"
                });
            }

            updateData.name = trimmedName;
            updateData.slug = slug;
        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (status !== undefined) {
            updateData.status = status;
        }

        // Store old image URL
        const oldImage = category.image;

        // Upload new image if provided
        if (req.file) {
            const uploadedImage = await uploadToCloudinary(
                req.file.buffer
            );

            updateData.image = uploadedImage.secure_url;
        }

        // Update MongoDB
        Object.assign(category, updateData);

        await category.save();

        // Delete old image after successful database update
        if (req.file && oldImage) {
            try {
                await deleteFromCloudinary(oldImage);
            } catch (cleanupError) {
                console.log(
                    "Old Category Image Cleanup Failed:",
                    cleanupError.message
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category
        });

    } catch (error) {
        console.log("Update Category Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE CATEGORY
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        // Check assigned products
        const assignedProducts = await Product.countDocuments({
            category: id
        });

        if (assignedProducts > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete category. ${assignedProducts} product(s) are assigned to it.`
            });
        }

        // Store category image
        const categoryImage = category.image;

        // Delete category from MongoDB
        await Category.findByIdAndDelete(id);

        // Delete image from Cloudinary
        let cloudinaryCleanup = "Not required";

        if (categoryImage) {
            try {
                await deleteFromCloudinary(categoryImage);
                cloudinaryCleanup = "Successful";
            } catch (cleanupError) {
                console.log(
                    "Category Image Cleanup Failed:",
                    cleanupError.message
                );

                cloudinaryCleanup = "Failed";
            }
        }

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully",
            cloudinaryCleanup
        });

    } catch (error) {
        console.log("Delete Category Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export {
    addCategory,
    getAllCategories,
    getSingleCategory,
    updateCategory,
    deleteCategory
};
