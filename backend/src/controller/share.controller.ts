import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JwtPayloadType } from "../utils/interface/files/file.interface";
import FileShare from "../model/share.model";
import mongoose from "mongoose";
import File from "../model/file.model";
import { transporter } from "../config/nodemailer.config";
import Users from "../model/user.model";
import { fileShare } from "../template/fileshare.template";

// SHARE FILE
export const shareFile = async (req: Request, res: Response) => {
    try {

        if (!req.body) {
            return res.status(400).json({
                success: false,
                message: "Request Body Is Missing",
            });
        };

        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "File ID Is Required",
            });
        };

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid File ID",
            });
        };

        const file = await File.findById(id);

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File Not Found",
            });
        };

        const { email } = req.body;

        if (!email || email.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Email ID Is Required",
            });
        };

        const { token } = req.cookies;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Access Token Is Required",
            });
        };

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtPayloadType;

        const user = await Users.findById(decodedToken?.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        };

        // NORMALIZE EMAIL
        const receiverEmail = email.trim().toLowerCase();

        // CREATE SHARE RECORD
        const share = await FileShare.create({
            receiverEmail,
            user: user._id,
            file: file._id,
        });

        // FRONTEND DOWNLOAD PAGE URL
        const downloadUrl = `${process.env.CLIENT_URI}/shared/${share._id}`;

        // SEND OTP TO EMAIL
        try {
            await transporter.sendMail({
                from: {
                    name: process.env.SITE_NAME,
                    address: process.env.SMTP_USER,
                },
                to: receiverEmail,
                subject: `${user.fullname.toUpperCase()} Shared a File With You | ${process.env.SITE_NAME}`,
                html: fileShare({
                    siteName: process.env.SITE_NAME,
                    senderName: user.fullname.toUpperCase(),
                    receiverEmail,
                    fileName: file.fileName,
                    fileType: file.type,
                    fileSize: file.size,
                    sharedAt: share.createdAt,
                    uploadedAt: file.createdAt,
                    updatedAt: file.updatedAt,
                    downloadUrl,
                }),
            });

        } catch (emailError) {
            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: "File Sent Successfully",
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("FILE SHARE FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// FETCH ALL SHARED FILES
export const fetchShareFiles = async (req: Request, res: Response) => {
    try {

        const { token } = req.cookies;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Access Token Is Required",
            });
        };

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtPayloadType;

        const user = await Users.findById(decodedToken?.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        };

        const sharedFiles = await FileShare
            .find({ user: user?._id })
            .populate("file")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Shared Files Fetch Successfully",
            sharedFiles,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("SHARED FILE FETCH FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// DELETE SHARED FILE
export const deleteShareFiles = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "File ID Is Required",
            });
        };

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid File ID",
            });
        };

        const { token } = req.cookies;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Access Token Is Required",
            });
        };

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtPayloadType;

        const user = await Users.findById(decodedToken?.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        };

        const file = await FileShare.findOne({ _id: id, user: user._id });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File Not Found",
            });
        };

        // DELETE DB RECORD
        await FileShare.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Shared File Deleted Successfully",
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("SHARED FILE DELETE FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// DOWNLOAD SHARED FILE
export const downloadShareFiles = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "File ID Is Required",
            });
        };

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid File ID",
            });
        };

        const shareFile = await FileShare.findById(id).populate("file").populate("user");

        if (!shareFile) {
            return res.status(400).json({
                success: false,
                message: "File Not Found",
            });
        };

        return res.status(200).json({
            success: true,
            message: "File Details Fetch Successfully",
            file: shareFile,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("SHARED FILE DETAILS FETCH FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};