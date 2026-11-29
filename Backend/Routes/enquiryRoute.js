import express from "express";

import {
    getAllEnquiries,
    createEnquiry,
    updateEnquiryStatus,
    deleteEnquiry
} from "../Controllers/enquiryController.js";

import authAdmin from "../Middlewares/authMiddleware.js";

const enquiryRouter = express.Router();

// Get all enquiries (Admin)
enquiryRouter.get("/list", authAdmin, getAllEnquiries);

// Create enquiry (Public)
enquiryRouter.post("/add", createEnquiry);

// Update enquiry status (Admin)
enquiryRouter.put("/update-status/:id", authAdmin, updateEnquiryStatus);

// Delete enquiry (Admin)
enquiryRouter.delete("/delete/:id", authAdmin, deleteEnquiry);

export default enquiryRouter;
