import mongoose, { Schema, model } from "mongoose";

const fileShareSchema = new Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: [true, "User ID Is Required"],
        index: true,
    },

    file: {
        type: mongoose.Types.ObjectId,
        ref: "File",
        required: [true, "User ID Is Required"],
        index: true,
    },

    receiverEmail: {
        type: String,
        trim: true,
        lowercase: true,
        required: [true, "Receiver Email ID Is Required"],
    },

}, { timestamps: true });

const FileShare = model("File_share", fileShareSchema);
export default FileShare;