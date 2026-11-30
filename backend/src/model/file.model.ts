import mongoose, { Schema, model } from "mongoose";

const fileSchema = new Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: [true, "User ID Is Required"],
        index: true,
    },

    fileName: {
        type: String,
        trim: true,
        lowercase: true,
        required: [true, "File Name Is Required"],
    },

    path: {
        type: String,
        trim: true,
        required: [true, "File Path Is Required"],
    },

    type: {
        type: String,
        trim: true,
        lowercase: true,
        required: [true, "File Type Is Required"],
    },

    size: {
        type: Number,
        required: [true, "File Size Is Required"],
    },

    provider: {
        type: String,
        enum: ["server", "cloudinary"],
        default: "cloudinary",
    },

    publicId: {
        type: String,
        default: null,
    },

}, { timestamps: true });

const File = model("File", fileSchema);
export default File;