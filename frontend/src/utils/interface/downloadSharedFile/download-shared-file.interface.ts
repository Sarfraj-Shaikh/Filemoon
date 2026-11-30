export type SharedFileData = {
    _id: string;
    createdAt: string | Date;
    updatedAt: string | Date;
    receiverEmail: string;
    user: {
        fullname: string;
    };
    file: {
        _id: string;
        fileName: string;
        path: string;
        type: string;
        size: number;
        provider: "server" | "cloudinary";
        publicId: string | null;
        createdAt: string | Date;
        updatedAt: string | Date;
    };
};