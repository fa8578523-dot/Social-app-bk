import mongoose, { Schema, Document } from "mongoose";

export interface IFollowRequest extends Document {
    sender: mongoose.Types.ObjectId;
    receiver: mongoose.Types.ObjectId;
    status: "pending" | "accepted" | "rejected";
}

const followRequestSchema = new Schema<IFollowRequest>(
    {
        sender: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        receiver: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending",
        },
    },
    { timestamps: true }
);

followRequestSchema.index(
    { sender: 1, receiver: 1 },
    { unique: true }
);

export default mongoose.model<IFollowRequest>(
    "FollowRequest",
    followRequestSchema
);