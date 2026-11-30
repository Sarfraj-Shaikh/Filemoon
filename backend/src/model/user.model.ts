import { Schema, model } from "mongoose";

const userSchema = new Schema({
    profileImg: {
        type: String,
        trim: true,
        default: null,
    },

    fullname: {
        type: String,
        trim: true,
        lowercase: true,
        required: [true, "Full Name Is Required"],
    },

    email: {
        type: String,
        trim: true,
        lowercase: true,
        required: [true, "Email ID Is Required"],
    },

    mobile: {
        type: String,
        trim: true,
        required: [true, "Mobile Number Is Required"],
    },

    password: {
        type: String,
        trim: true,
        required: [true, "Password Is Required"],
    },

}, { timestamps: true });

const Users = model("User", userSchema);
export default Users;