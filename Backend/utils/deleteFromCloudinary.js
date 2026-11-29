import cloudinary from "../config/cloudinary.js";

const deleteFromCloudinary = async (imageUrl) => {
    try {
        if (!imageUrl) return;

        const uploadIndex = imageUrl.indexOf("/upload/");

        if (uploadIndex === -1) return;

        let publicId = imageUrl.substring(uploadIndex + 8);

        // Remove version number
        publicId = publicId.replace(/^v\d+\//, "");

        // Remove file extension
        publicId = publicId.replace(/\.[^/.]+$/, "");

        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "image"
        });

        console.log("Cloudinary Image Deleted:", result.result);

        return result;

    } catch (error) {
        console.log("Cloudinary Delete Error:", error.message);
        throw error;
    }
};

export default deleteFromCloudinary;