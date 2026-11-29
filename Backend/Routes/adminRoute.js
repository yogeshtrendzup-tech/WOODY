import express from "express";
import { adminLogin, getAdminProfile } from "../Controllers/adminController.js";
import authAdmin from "../Middlewares/authMiddleware.js";

const adminRouter = express.Router();

adminRouter.post("/login", adminLogin);

adminRouter.get("/profile", authAdmin, getAdminProfile);


export default adminRouter;