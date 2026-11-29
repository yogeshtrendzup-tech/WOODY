import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        // PRODUCT INFORMATION
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        // CATEGORY REFERENCE
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        room: {
            type: String,
            default: ""
        },

        material: {
            type: String,
            default: ""
        },

        // PRODUCT PRICING
        price: {
            type: Number,
            required: true,
            min: 0
        },

        oldPrice: {
            type: Number,
            default: 0,
            min: 0
        },

        discount: {
            type: Number,
            default: 0,
            min: 0
        },

        // PRODUCT IMAGES
        image: {
            type: String,
            required: true
        },

        hoverImage: {
            type: String,
            default: ""
        },

        images: {
            type: [String],
            default: []
        },

        // PRODUCT RATINGS
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },

        reviews: {
            type: Number,
            default: 0,
            min: 0
        },

        // PRODUCT SALES & POPULARITY
        totalSales: {
            type: Number,
            default: 0,
            min: 0
        },

        views: {
            type: Number,
            default: 0,
            min: 0
        },

        // PRODUCT LABELS
        badge: {
            type: String,
            default: ""
        },

        isFeatured: {
            type: Boolean,
            default: false
        },

        // INVENTORY
        stock: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },

        // PRODUCT STATUS
        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const Product = mongoose.model("Product", productSchema);

export default Product;