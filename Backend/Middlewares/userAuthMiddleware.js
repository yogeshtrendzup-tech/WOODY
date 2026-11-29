import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
    try {
        // Get authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not Authorized. Login Again."
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check user role
        if (decoded.role !== "user") {
            return res.status(403).json({
                success: false,
                message: "Access denied. User only."
            });
        }

        // Attach user ID to request
        req.userId = decoded.id;

        next();

    } catch (error) {
        console.log("User Auth Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Login Again."
        });
    }
};

export default userAuth;