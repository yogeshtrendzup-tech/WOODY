import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";
import Admin from "./Models/adminModel.js";

dotenv.config();

const seedAdmin = async () => {
    try {
        await connectDB();

        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin email or password is missing in .env");
        }

        // Check whether admin already exists
        const existingAdmin = await Admin.findOne({
            email: ADMIN_EMAIL
        });

        if (existingAdmin) {
            console.log("Admin already exists!");
            process.exit(0);
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        // Create admin
        const admin = await Admin.create({
            name: ADMIN_NAME || "WOODY Admin",
            email: ADMIN_EMAIL,
            password: hashedPassword
        });

        console.log("Admin created successfully!");
        console.log("Admin Email:", admin.email);

        process.exit(0);

    } catch (error) {
        console.log("Admin creation failed:", error.message);
        process.exit(1);
    }
};

seedAdmin();