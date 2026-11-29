import express from "express";

import {
    addProduct,
    getAllProducts,
    getSingleProduct,
    updateProduct,
    deleteProduct
} from "../Controllers/productController.js";

import authAdmin from "../Middlewares/authMiddleware.js";
import upload from "../Middlewares/uploadMiddleware.js";

const productRouter = express.Router();

// PUBLIC ROUTES
productRouter.get("/list", getAllProducts);
productRouter.get("/:id", getSingleProduct);

// ADMIN ROUTES
productRouter.post(
    "/add",
    authAdmin,
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "hoverImage", maxCount: 1 },
        { name: "images", maxCount: 10 }
    ]),
    addProduct
);

productRouter.put(
    "/update/:id",
    authAdmin,
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "hoverImage", maxCount: 1 },
        { name: "images", maxCount: 3 }
    ]),
    updateProduct
);

productRouter.delete(
    "/delete/:id",
    authAdmin,
    deleteProduct
);

export default productRouter;