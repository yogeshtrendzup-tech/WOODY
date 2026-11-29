import mongoose from "mongoose";

const securityQuestionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true
        },

        answerHash: {
            type: String,
            required: true
        }
    },
    {
        _id: false
    }
);

const userSchema = new mongoose.Schema(
    {
        // USER INFORMATION
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            default: ""
        },

        // USER PASSWORD
        password: {
            type: String,
            required: true,
            select: false
        },

        // SECURITY QUESTIONS
        securityQuestions: {
            type: [securityQuestionSchema],
            required: true,
            select: false,
            validate: {
                validator: function (questions) {
                    return questions && questions.length === 2;
                },
                message: "Exactly two security questions are required"
            }
        },

        // PASSWORD RESET
        passwordResetToken: {
            type: String,
            select: false
        },

        passwordResetExpires: {
            type: Date,
            select: false
        },

        // ACCOUNT STATUS
        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;