import { NextFunction, Request, Response } from "express";
import multer from "multer";
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: Number(process.env.MAX_FILE_SIZE) || 2 * 1024 * 1024,
        files: 1,
    },
});

export const uploadSingleFile = upload.single("file");

export const fileValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {

        // INVALID VALIDATION
        if (!req.body) {
            return res.status(500).json({
                success: false,
                message: "Request Body Is Missing",
            });
        };

        const file = req.file;

        // FILE VALIDATION
        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Please Select a File",
            });
        };

        const { provider, filename } = req.body;

        // PROVIDER VALIDATION
        if (!["server", "cloudinary"].includes(provider)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Storage Provider",
            });
        };

        // FILENAME VALIDATION
        const fileName = filename?.trim() || file.originalname;

        if (!fileName) {
            return res.status(400).json({
                success: false,
                message: "File Name Is Required",
            });
        };

        // TOKEN VALIDATION
        const { token } = req.cookies;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Access Token Is Missing",
            });
        };

        next();

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("FILE VALIDATION FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};