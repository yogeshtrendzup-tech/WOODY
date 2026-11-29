import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../Models/userModel.js";

// ================= SECURITY QUESTIONS =================

const SECURITY_QUESTIONS = [
    "What is your mother's maiden name?",
    "What was the name of your first school?",
    "What is your childhood nickname?",
    "In which city were you born?",
    "What was the name of your first pet?",
    "Who was your childhood best friend?"
];

const normalizeAnswer = (answer) => {
    return answer.trim().toLowerCase();
};
// ================= USER REGISTER =================

// ================= USER REGISTER =================

const userRegister = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            password,
            securityQuestions
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Validate security questions
        if (
            !Array.isArray(securityQuestions) ||
            securityQuestions.length !== 2
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select exactly two security questions"
            });
        }

        const [first, second] = securityQuestions;

        if (
            !first.question ||
            !first.answer ||
            !second.question ||
            !second.answer
        ) {
            return res.status(400).json({
                success: false,
                message: "Both security questions and answers are required"
            });
        }

        if (
            first.question === second.question
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select two different questions"
            });
        }

        if (
            !SECURITY_QUESTIONS.includes(first.question) ||
            !SECURITY_QUESTIONS.includes(second.question)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid security question selected"
            });
        }

        if (
            !first.answer.trim() ||
            !second.answer.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Security answers cannot be empty"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        // Hash security answers
        const hashedSecurityQuestions = await Promise.all(
            securityQuestions.map(async (item) => ({
                question: item.question,
                answerHash: await bcrypt.hash(
                    normalizeAnswer(item.answer),
                    12
                )
            }))
        );

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            phone: phone || "",
            password: hashedPassword,
            securityQuestions: hashedSecurityQuestions
        });

        const token = jwt.sign(
            {
                id: user._id,
                role: "user"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                status: user.status
            }
        });

    } catch (error) {
        console.log("User Register Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= GET SECURITY QUESTIONS =================

const getSecurityQuestions = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+securityQuestions");

        if (!user || user.securityQuestions?.length !== 2) {
            return res.status(404).json({
                success: false,
                message: "Account not found or security questions unavailable"
            });
        }

        return res.status(200).json({
            success: true,
            questions: user.securityQuestions.map(item => ({
                question: item.question
            }))
        });

    } catch (error) {
        console.log("Get Security Questions Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
};

// ================= VERIFY SECURITY ANSWERS =================

const verifySecurityAnswers = async (req, res) => {
    try {
        const { email, answers } = req.body;

        if (
            !email ||
            !Array.isArray(answers) ||
            answers.length !== 2 ||
            answers.some(answer => typeof answer !== "string" || !answer.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and both security answers are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+securityQuestions");

        if (!user || user.securityQuestions?.length !== 2) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or security answers"
            });
        }

        // Verify both answers
        const firstAnswerValid = await bcrypt.compare(
            normalizeAnswer(answers[0]),
            user.securityQuestions[0].answerHash
        );

        const secondAnswerValid = await bcrypt.compare(
            normalizeAnswer(answers[1]),
            user.securityQuestions[1].answerHash
        );

        if (!firstAnswerValid || !secondAnswerValid) {
            return res.status(400).json({
                success: false,
                message: "Security answers are incorrect"
            });
        }

        // Generate temporary reset token
        const resetToken = crypto.randomBytes(32).toString("hex");

        const hashedResetToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.passwordResetToken = hashedResetToken;

        // Token valid for 10 minutes
        user.passwordResetExpires = Date.now() + 10 * 60 * 1000;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Security verification successful",
            resetToken
        });

    } catch (error) {
        console.log("Verify Security Answers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
};

// ================= RESET FORGOTTEN PASSWORD =================

const resetForgottenPassword = async (req, res) => {
    try {
        const { resetToken, newPassword } = req.body;

        if (!resetToken || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Reset token and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        const hashedResetToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        const user = await User.findOne({
            passwordResetToken: hashedResetToken,
            passwordResetExpires: {
                $gt: Date.now()
            }
        }).select("+passwordResetToken +passwordResetExpires");

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Reset token is invalid or expired"
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        // Clear reset token after successful password update
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please log in."
        });

    } catch (error) {
        console.log("Reset Forgotten Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
};


// ================= USER LOGIN =================

const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user and include password
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check account status
        if (user.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive"
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: user._id,
                role: "user"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                status: user.status
            }
        });

    } catch (error) {
        console.log("User Login Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ================= GET USER PROFILE =================

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.log("Get User Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ================= UPDATE USER PROFILE =================

const updateUserProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty"
                });
            }

            user.name = name.trim();
        }

        if (phone !== undefined) {
            user.phone = phone.trim();
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                status: user.status
            }
        });

    } catch (error) {
        console.log("Update User Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ================= CHANGE PASSWORD =================

    const changePassword = async (req, res) => {
        try {
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    success: false,
                    message: "Current password and new password are required"
                });
            }

            if (newPassword.length < 8) {
                return res.status(400).json({
                    success: false,
                    message: "New password must be at least 8 characters"
                });
            }

            const user = await User.findById(req.userId)
                .select("+password");

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            // Verify current password
            const isPasswordValid = await bcrypt.compare(
                currentPassword,
                user.password
            );

            if (!isPasswordValid) {
                return res.status(400).json({
                    success: false,
                    message: "Current password is incorrect"
                });
            }

            // Hash new password
            user.password = await bcrypt.hash(newPassword, 12);

            await user.save();

            return res.status(200).json({
                success: true,
                message: "Password changed successfully. Please log in again."
            });

        } catch (error) {
            console.log("Change Password Error:", error);

            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    };


export {
    userRegister,
    userLogin,
    getUserProfile,
    updateUserProfile,
    changePassword,
    getSecurityQuestions,
    verifySecurityAnswers,
    resetForgottenPassword
};