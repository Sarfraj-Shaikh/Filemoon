export interface FileShareEmailProps {
    siteName?: string;
    senderName: string;
    receiverEmail: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    sharedAt: Date | string;
    uploadedAt: Date | string;
    updatedAt?: Date | string;
    downloadUrl: string;
};