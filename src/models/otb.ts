import mongoose, { type Model } from "mongoose";

const { model, models, Schema } = mongoose;
import type { IOtp } from "../otpInterface/InterfaceOtp.js";

const otpSchema = new Schema<IOtp>(
    {
        codeHash: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            index: true,
        },
        purpose: {
            type: String,
            enum: ["verify", "reset", "login"],
            required: true,
        },

        attempts: {
            type: Number,
            default: 0,
        },

        expiresAt: {
            type: Date,
            required: true,
            index: { expires: 0 },
        },
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: false,
        },
    },
);

otpSchema.index({ email: 1, purpose: 1 });

export const Otp: Model<IOtp> =
    (models.Otp as Model<IOtp>) || model<IOtp>("Otp", otpSchema);