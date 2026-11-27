import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    isVerified: boolean;
    isPrivate: boolean;
    bio: string;
    profilePicture?: string;
    followers: mongoose.Types.ObjectId[];
    following: mongoose.Types.ObjectId[];
    resetOTP?: string;
    resetOTPExpires?: Date;
    verificationToken?: string;
    googleId?: string;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },

        password: {
            type: String,
            select: false
        },

        isVerified: {
            type: Boolean,
            default: false
        },

        isPrivate: {
            type: Boolean,
            default: false
        },

        bio: {
            type: String,
            default: ""
        },

        profilePicture: String,

        followers: [{
            type: Schema.Types.ObjectId,
            ref: "User"
        }],

        following: [{
            type: Schema.Types.ObjectId,
            ref: "User"
        }],

        resetOTP: String,
        resetOTPExpires: Date,
        verificationToken: String,
        googleId: String
    },
    { timestamps: true }
);

export default mongoose.model<IUser>("User", userSchema);