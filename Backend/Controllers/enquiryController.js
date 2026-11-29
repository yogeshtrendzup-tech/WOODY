import Enquiry from "../Models/enquiryModel.js";

// ======================================
// 1. GET ALL ENQUIRIES
// ======================================

const getAllEnquiries = async (req, res) => {
    try {
        const enquiries = await Enquiry.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "All enquiries fetched successfully",
            totalEnquiries: enquiries.length,
            enquiries
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================
// 2. CREATE ENQUIRY
// ======================================

// ======================================
// CREATE ENQUIRY
// ======================================

const createEnquiry = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            orderId,
            subject,
            message
        } = req.body;

        if (
            !name?.trim() ||
            !email?.trim() ||
            !subject?.trim() ||
            !message?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const enquiry = await Enquiry.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone?.trim() || "",
            orderId: orderId?.trim() || "",
            subject: subject.trim(),
            message: message.trim(),
            status: "New"
        });

        return res.status(201).json({
            success: true,
            message: "Your enquiry has been submitted successfully!",
            enquiry
        });

    } catch (error) {
        console.error("Create Enquiry Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit your enquiry. Please try again."
        });
    }
};

// ======================================
// 3. UPDATE ENQUIRY STATUS
// ======================================

const updateEnquiryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["New", "Pending", "Resolved", "Closed"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        const enquiry = await Enquiry.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Enquiry status updated successfully",
            enquiry
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================
// 4. DELETE ENQUIRY
// ======================================

const deleteEnquiry = async (req, res) => {
    try {
        const { id } = req.params;

        const enquiry = await Enquiry.findByIdAndDelete(id);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Enquiry deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export {
    getAllEnquiries,
    createEnquiry,
    updateEnquiryStatus,
    deleteEnquiry
};
