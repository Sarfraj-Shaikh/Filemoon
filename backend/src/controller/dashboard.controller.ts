
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import File from "../model/file.model";
import { JwtPayloadType } from "../utils/interface/files/file.interface";
import FileShare from "../model/share.model";

// DASHBOARD DATA
export const dashboard = async (req: Request, res: Response) => {
    try {

        const { token } = req.cookies;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Access Token Is Missing",
            });
        }

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as jwt.JwtPayload & JwtPayloadType;

        // CHECK USER ID
        if (!decodedToken?.id || !mongoose.Types.ObjectId.isValid(decodedToken.id)) {
            return res.status(401).json({
                success: false,
                message: "Invalid User ID",
            });
        }

        // CONVERT STRING TO OBJECT ID
        const userId = new mongoose.Types.ObjectId(decodedToken.id);

        // AGGREGATE FILE STATS
        const stats = await File.aggregate([
            {
                $match: {
                    user: userId,
                },
            },
            {
                $group: {
                    _id: "$type",
                    total: { $sum: 1 },
                    totalSize: { $sum: "$size" },
                },
            },
            {
                $sort: {
                    total: -1,
                },
            },
        ]);

        // TOTAL FILES
        const totalFiles = stats.reduce(
            (total, item) => total + item.total,
            0
        );

        // TOTAL STORAGE
        const totalStorage = stats.reduce(
            (total, item) => total + item.totalSize,
            0
        );

        // FINAL REPORTS
        const reports = {
            stats,
            totalFiles,
            totalStorage,
        };

        const files = await File.find({ user: userId }).limit(10).sort({ createdAt: -1 });
        const sharedFiles = await FileShare
            .find({ user: userId })
            .populate("file")
            .limit(10)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Dashboard Reports Fetch Successfully",
            reports,
            files,
            sharedFiles,
        });

    } catch (err: unknown) {

        if (err instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: "Invalid Access Token",
            });
        }

        if (err instanceof Error) {
            console.log(err.message);
            console.log("DASHBOARD DATA FETCH FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};
