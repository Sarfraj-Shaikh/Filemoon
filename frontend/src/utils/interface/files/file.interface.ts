// STORAGE PROVIDER
export type StorageProvider = "server" | "cloudinary";

// FILE ITEMS
export interface FileItem {
    _id: string;
    user: string;
    fileName: string;
    path: string;
    type: string;
    size: number;
    provider: StorageProvider;
    publicId: string | null;
    createdAt: string;
    updatedAt: string;
};

// FILE FORMS
export interface FileForm {
    file: File | null;
    fileName: string;
    provider: StorageProvider;
};

// FILE RESPONSES
export interface FilesResponse {
    success: boolean;
    message: string;
    data: {
        files: FileItem[];
        currentPage: number;
        totalFiles: number;
        totalPages: number;
        hasNextPage: boolean;
    };
};