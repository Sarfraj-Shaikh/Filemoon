import cloudinary from "../config/cloudinary.config";
import { nanoid } from "nanoid";
import fs from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { Request, Response } from "express";
import mongoose from "mongoose";
import File from "../model/file.model";
import jwt from "jsonwebtoken";
import { IFile, JwtPayloadType, UploadedFile } from "../utils/interface/files/file.interface";
const customFolderName = process.env.SITE_NAME?.split(" ").join("-").toLocaleLowerCase();

// GET RESOURCE TYPE
const getCloudinaryResourceType = (mimeType: string) => {
    if (mimeType.startsWith("image/")) {
        return "image";
    }

    if (
        mimeType.startsWith("video/") ||
        mimeType.startsWith("audio/")
    ) {
        return "video";
    }

    return "raw";
};

// LOCAL UPLOAD DIRECTORY
const uploadDirectory = path.resolve("uploads");

// SERVER FILE UPLOAD
const uploadToServer = async (file: UploadedFile) => {
    // CHECK "Uploads" FOLDER EXIST
    await fs.mkdir(uploadDirectory, { recursive: true });

    // FILE EXTENTION + NAME + PATH
    const extension = path.extname(file.originalname).toLowerCase();
    const serverFilename = `${nanoid()}${extension}`;
    const filePath = path.join(uploadDirectory, serverFilename);

    // ADD FILE IN "Upload" FOLDER
    await fs.writeFile(filePath, file.buffer);

    return {
        serverFilename,
        url: `${process.env.SERVER_URL}/uploads/${serverFilename}`,
    };
};

// CLOUDINARY FILE UPLOAD
const uploadToCloudinary = async (file: UploadedFile) => {
    // UPLOAD FILE + CUSTOM FOLDER NAME
    return new Promise<any>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: customFolderName, resource_type: "auto", },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                if (!result) {
                    return reject(new Error("Cloudinary Upload Failed"));
                }

                resolve(result);
            }
        );

        Readable.from(file.buffer).pipe(stream);
    });
};

// UPLOAD FILE
export const uploadFile = async (req: Request, res: Response) => {
    let uploadedServerFilename: string | null = null;
    let uploadedCloudinaryId: string | null = null;
    let uploadedCloudinaryType: string | null = null;

    try {
        const { provider, filename } = req.body;
        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtPayloadType;
        const userId = decodedToken?.id;

        const file = req.file;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Please Select a File",
            });
        };

        const fileName = filename?.trim() || file?.originalname;

        let fileData: IFile;

        // SERVER STORAGE
        if (provider === "server") {
            const result = await uploadToServer(file);

            uploadedServerFilename = result.serverFilename;

            fileData = {
                user: userId,
                fileName,
                path: result.url,
                type: file?.mimetype,
                size: file?.size,
                provider: "server",
                publicId: null,
                resourceType: null,
            };
        } else {
            // CLOUDINARY STORAGE
            const result = await uploadToCloudinary(file);

            uploadedCloudinaryId = result.public_id;
            uploadedCloudinaryType = result.resource_type;

            fileData = {
                user: userId,
                fileName,
                path: result.secure_url,
                type: file?.mimetype,
                size: result.bytes,
                provider: "cloudinary",
                publicId: result.public_id,
                resourceType: result.resource_type,
            };
        }

        // SAVE TO DATABASE
        const savedFile = await File.create(fileData);

        return res.status(201).json({
            success: true,
            message: "File Uploaded Successfully",
            data: savedFile,
        });

    } catch (err) {
        // CLEANUP LOCAL FILE IF DATABASE SAVE FAILS
        if (uploadedServerFilename) {
            await fs.unlink(path.join(uploadDirectory, uploadedServerFilename)).catch(() => { });
        };

        // CLEANUP CLOUDINARY FILE IF DATABASE SAVE FAILS
        if (uploadedCloudinaryId) {
            await cloudinary.uploader.destroy(uploadedCloudinaryId,
                { resource_type: uploadedCloudinaryType as any, }
            ).catch(() => { });
        };

        if (err instanceof Error) {
            console.log(err.message);
            console.log("FILE UPLOAD FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// DOWNLOAD FILE
export const downloadFile = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication Required",
            });
        }

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid File ID",
            });
        }

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as jwt.JwtPayload & JwtPayloadType;

        const file = await File.findOne({
            _id: id,
            user: decodedToken.id,
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File Not Found",
            });
        }

        // CLOUDINARY STORAGE
        if (file.provider === "cloudinary") {
            if (!file.publicId) {
                return res.status(404).json({
                    success: false,
                    message: "Cloudinary File Not Found",
                });
            }

            const resourceType = getCloudinaryResourceType(file.type);

            const downloadUrl = cloudinary.url(file.publicId, {
                resource_type: resourceType,
                type: "upload",
                flags: "attachment",
                secure: true,
            });

            return res.status(200).json({
                success: true,
                data: {
                    downloadUrl,
                    fileName: file.fileName,
                },
            });
        }

        // SERVER STORAGE
        if (file.provider === "server") {
            const filename = path.basename(
                new URL(file.path).pathname
            );

            const filePath = path.resolve(uploadDirectory, filename);

            try {
                await fs.access(filePath);
            } catch {
                return res.status(404).json({
                    success: false,
                    message: "File Not Found On Server",
                });
            }

            return res.download(filePath, file.fileName);
        }

        return res.status(400).json({
            success: false,
            message: "Invalid Storage Provider",
        });

    } catch (err) {
        console.error("FILE DOWNLOAD FAILED:", err);

        if (err instanceof Error) {
            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "File Download Failed",
        });
    }
};

// GET ALL FILES
export const getAllFiles = async (req: Request, res: Response) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const { token } = req.cookies;
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload & JwtPayloadType;
        const userId = decodedToken?.id;

        const [files, totalFiles] = await Promise.all([
            File.find({ user: userId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            File.countDocuments({ user: userId }),
        ]);

        return res.status(200).json({
            success: true,
            message: "Files Fetched Successfully",
            data: {
                files,
                currentPage: page,
                totalFiles,
                totalPages: Math.ceil(totalFiles / limit),
                hasNextPage: skip + files.length < totalFiles,
            },
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("FILE FETCH FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// UPDATE FILE
export const updateFile = async (req: Request, res: Response) => {
    try {
        const { fileName } = req.body;

        if (!fileName?.trim()) {
            return res.status(400).json({
                success: false,
                message: "File Name Is Required",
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

        const updatedFile = await File.findByIdAndUpdate(
            id,
            { $set: { fileName: fileName.trim(), }, },
            { new: true, runValidators: true, }
        );

        if (!updatedFile) {
            return res.status(404).json({
                success: false,
                message: "File Not Found",
            });
        };

        return res.status(200).json({
            success: true,
            message: "File Updated Successfully",
            data: updatedFile,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("FILE UPDATE FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// DELETE FILE
export const deleteFile = async (req: Request, res: Response) => {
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

        const file = await File.findById(id);

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File Not Found",
            });
        };

        // EXTEND TYPE LOCALLY
        const fileData = file as typeof file & {
            serverFilename?: string | null;
            resourceType?: string | null;
            publicId?: string | null;
        };

        // SERVER STORAGE
        if (fileData.provider === "server") {
            if (fileData.serverFilename) {
                const filePath = path.join(uploadDirectory, path.basename(fileData.serverFilename));
                await fs.unlink(filePath).catch((error: NodeJS.ErrnoException) => {
                    if (error.code !== "ENOENT") {
                        throw error;
                    };
                });
            };

        } else if (fileData.provider === "cloudinary") {

            // CLOUDINARY STORAGE
            if (!fileData.publicId) {
                throw new Error("Cloudinary public ID not found");
            }

            const result = await cloudinary.uploader.destroy(
                fileData.publicId,
                { resource_type: fileData.resourceType || "image", }
            );

            if (
                result.result !== "ok" &&
                result.result !== "not found"
            ) {
                throw new Error("Cloudinary File Deletion Failed");
            }
        }

        // DELETE DATABASE RECORD
        await File.findByIdAndDelete(fileData._id);

        return res.status(200).json({
            success: true,
            message: "File Deleted Successfully",
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("FILE DELETE FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

