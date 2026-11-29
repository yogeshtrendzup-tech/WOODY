import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        // Category Name
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        // URL-friendly category name
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        // Category Description
        description: {
            type: String,
            default: ""
        },

        // Category Image (Cloudinary URL)
        image: {
            type: String,
            required: true
        },

        // Category Status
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

const Category = mongoose.model("Category", categorySchema);

export default Category;