export interface StatsInterface {
    _id: string;
    total: number;
    totalSize: number;
}

export interface ReportInterface {
    success: boolean;
    message: string;
    reports: {
        stats: StatsInterface[];
        totalFiles: number;
        totalStorage: number;
    };
};

export interface FileInterface {
    _id: string;
    user: string;
    fileName: string;
    path: string;
    type: string;
    size: number;
    provider: "server" | "cloudinary";
    publicId: string | null;
    createdAt: string;
    updatedAt: string;
    __v: number;
};

export interface SharedFileInterface {
    _id: string;
    user: string;
    file: FileInterface;
    receiverEmail: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
};