import express from "express";

import {
    addCategory,
    getAllCategories,
    getSingleCategory,
    updateCategory,
    deleteCategory
} from "../Controllers/categoryController.js";

import authAdmin from "../Middlewares/authMiddleware.js";
import upload from "../Middlewares/uploadMiddleware.js";

const categoryRouter = express.Router();


// PUBLIC ROUTES

// Get all categories
categoryRouter.get("/list", getAllCategories);

// Get single category
categoryRouter.get("/:id", getSingleCategory);


// ADMIN ROUTES

// Add category
categoryRouter.post(
    "/add",
    authAdmin,
    upload.single("image"),
    addCategory
);

// Update category
categoryRouter.put(
    "/update/:id",
    authAdmin,
    upload.single("image"),
    updateCategory
);

// Delete category
categoryRouter.delete(
    "/delete/:id",
    authAdmin,
    deleteCategory
);

export default categoryRouter;