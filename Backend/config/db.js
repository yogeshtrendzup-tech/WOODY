import mongoose from "mongoose";

// Cache the Mongoose connection across serverless invocations
const cached = globalThis._mongooseCache || (globalThis._mongooseCache = { conn: null, promise: null });

const connectDB = async () => {
    if (cached.conn) {
        return cached.conn;
    }

    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI environment variable is not defined");
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(process.env.MONGODB_URI).then((m) => {
            console.log("MongoDB Connected Successfully");
            return m;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (error) {
        cached.promise = null;
        console.log("MongoDB Connection Error:", error.message);
        if (!process.env.VERCEL) {
            process.exit(1);
        }
        throw error;
    }

    return cached.conn;
};

export default connectDB;