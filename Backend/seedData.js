import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Category from "./Models/categoryModel.js";
import Product from "./Models/productModel.js";

dotenv.config();

const seedData = async () => {
    try {
        await connectDB();

        await Category.deleteMany({});
        await Product.deleteMany({});
        console.log("Cleared existing data.");

        const categoryData = [
            { name: "Sofas", slug: "sofas", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&q=80", status: "Active" },
            { name: "Chairs", slug: "chairs", image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=500&q=80", status: "Active" },
            { name: "Beds", slug: "beds", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500&q=80", status: "Active" },
            { name: "Tables", slug: "tables", image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500&q=80", status: "Active" },
            { name: "Storage", slug: "storage", image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500&q=80", status: "Active" },
            { name: "Dining", slug: "dining", image: "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=500&q=80", status: "Active" },
            { name: "Lighting", slug: "lighting", image: "https://images.unsplash.com/photo-1507403880771-2e9c623c327e?w=500&q=80", status: "Active" }
        ];

        const createdCategories = await Category.insertMany(categoryData);
        console.log("Created " + createdCategories.length + " categories");

        const categoryMap = {};
        createdCategories.forEach(cat => { categoryMap[cat.name] = cat._id; });

        const productData = [
            { name: "Modern Velvet Sofa", room: "Living Room", category: categoryMap["Sofas"], price: 47999, oldPrice: 59999, rating: 4.8, reviews: 132, badge: "Bestseller", description: "Modern velvet sofa", stock: 15, material: "Premium Velvet", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&q=80", status: "Active", isFeatured: true },
            { name: "Accent Lounge Chair", room: "Office", category: categoryMap["Chairs"], price: 18699, oldPrice: 21999, rating: 4.7, reviews: 96, badge: "-25%", description: "Stylish accent chair", stock: 20, material: "Solid Wood", image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=500&q=80", status: "Active" },
            { name: "Premium Wooden Bed", room: "Bedroom", category: categoryMap["Beds"], price: 54999, oldPrice: 72999, rating: 4.8, reviews: 210, badge: "New Arrival", description: "Premium wooden bed", stock: 8, material: "Solid Sheesham Wood", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500&q=80", status: "Active" },
            { name: "Round Coffee Table", room: "Outdoor", category: categoryMap["Tables"], price: 12299, oldPrice: 14999, rating: 4.7, reviews: 88, badge: "-20%", description: "Round coffee table", stock: 25, material: "Engineered Wood", image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500&q=80", status: "Active" },
            { name: "Rattan Storage Cabinet", room: "Other", category: categoryMap["Storage"], price: 36499, oldPrice: 46999, rating: 4.6, reviews: 74, badge: "New Arrival", description: "Rattan storage cabinet", stock: 12, material: "Natural Rattan", image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500&q=80", status: "Active" },
            { name: "Tripod Floor Lamp", room: "Other", category: categoryMap["Lighting"], price: 7199, oldPrice: 8999, rating: 4.7, reviews: 64, badge: "-20%", description: "Tripod floor lamp", stock: 18, material: "Metal and Fabric", image: "https://images.unsplash.com/photo-1507403880771-2e9c623c327e?w=500&q=80", status: "Active" }
        ];

        const createdProducts = await Product.insertMany(productData);
        console.log("Created " + createdProducts.length + " products");
        createdProducts.forEach(p => console.log("  - " + p.name + " (ID: " + p._id + ")"));

        console.log("\n=== Seed completed successfully! ===");
        console.log("MongoDB product IDs are now in the database.");
        process.exit(0);
    } catch (error) {
        console.error("Seed failed:", error.message);
        process.exit(1);
    }
};

seedData();