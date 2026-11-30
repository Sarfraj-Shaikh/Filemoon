import { Types } from "mongoose";

export interface JwtPayloadType {
    _id: string;
};

export type serverFilenameType = string | null;

export interface IFile {
    user: Types.ObjectId;
    fileName: string;
    path: string;
    type: string | undefined;
    size: number | undefined;
    serverFilename?: serverFilenameType;
    provider: "server" | "cloudinary";
    publicId: string | null;
    resourceType: string | null;
};

// MULTER FILE TYPE
export type UploadedFile = Express.Multer.File;

export type FileDocumentWithServerFilename = {
    _id: Types.ObjectId;
    provider: "server" | "cloudinary";
    serverFilename?: string | null;
    publicId?: string | null;
    resourceType?: string | null;
};