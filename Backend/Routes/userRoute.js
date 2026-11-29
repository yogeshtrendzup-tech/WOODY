import express from "express";

import {
    userRegister,
    userLogin,
    getUserProfile,
    updateUserProfile,
    changePassword,
    getSecurityQuestions,
    verifySecurityAnswers,
    resetForgottenPassword
} from "../Controllers/userController.js";

import userAuth from "../Middlewares/userAuthMiddleware.js";

const userRouter = express.Router();

// ================= PUBLIC ROUTES =================

userRouter.post("/register", userRegister);

userRouter.post("/login", userLogin);

// FORGOT PASSWORD ROUTES

userRouter.post(
    "/forgot-password/questions",
    getSecurityQuestions
);

userRouter.post(
    "/forgot-password/verify",
    verifySecurityAnswers
);

userRouter.post(
    "/forgot-password/reset",
    resetForgottenPassword
);

// ================= PROTECTED ROUTES =================

userRouter.get("/profile", userAuth, getUserProfile);

userRouter.put("/update-profile", userAuth, updateUserProfile);

userRouter.put("/change-password", userAuth, changePassword);

export default userRouter;