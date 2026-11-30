import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import moment from "moment";
import { isAxiosError } from "axios";
import Loading from "../../../components/Loading";
import api from "../../../libs/api.lib";
import type { SharedFileData } from "../../../utils/interface/downloadSharedFile/download-shared-file.interface";

const siteName = import.meta.env.VITE_SITE_NAME;

const formatFileSize = (bytes: number) => {
    if (!bytes) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];

    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
};

const getFileIcon = (type: string) => {
    const value = type.toLowerCase();

    if (value.includes("pdf")) {
        return {
            icon: "ri-file-pdf-2-fill",
            color: "text-red-500",
            bg: "bg-red-50",
            label: "PDF Document",
        };
    }

    if (value.includes("image")) {
        return {
            icon: "ri-image-fill",
            color: "text-blue-500",
            bg: "bg-blue-50",
            label: "Image File",
        };
    }

    if (value.includes("video")) {
        return {
            icon: "ri-video-fill",
            color: "text-purple-500",
            bg: "bg-purple-50",
            label: "Video File",
        };
    }

    if (value.includes("audio")) {
        return {
            icon: "ri-music-2-fill",
            color: "text-pink-500",
            bg: "bg-pink-50",
            label: "Audio File",
        };
    }

    if (value.includes("zip") || value.includes("compressed")) {
        return {
            icon: "ri-file-zip-fill",
            color: "text-yellow-600",
            bg: "bg-yellow-50",
            label: "Archive File",
        };
    }

    if (value.includes("spreadsheet") || value.includes("excel")) {
        return {
            icon: "ri-file-excel-2-fill",
            color: "text-green-600",
            bg: "bg-green-50",
            label: "Spreadsheet",
        };
    }

    if (value.includes("document") || value.includes("word")) {
        return {
            icon: "ri-file-word-2-fill",
            color: "text-blue-600",
            bg: "bg-blue-50",
            label: "Document",
        };
    }

    return {
        icon: "ri-file-3-fill",
        color: "text-purple-600",
        bg: "bg-purple-50",
        label: "File",
    };
};

const getErrorMessage = (error: unknown, fallback: string) => {
    if (isAxiosError(error)) {
        return error.response?.data?.message || fallback;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return fallback;
};

const DownloadSharedFile = () => {
    const params = useParams();
    const { id: shareId } = params

    const [loading, setLoading] = useState(true);
    const [isDownloading, setIsDownloading] = useState(false);
    const [share, setShare] = useState<SharedFileData | null>(null);
    const [error, setError] = useState("");

    // FETCH SHARED FILE
    const fetchSharedFile = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            if (!shareId) {
                throw new Error("Invalid Share Link");
            }

            const { data } = await api.get(`/file/share/${shareId}`);
            setShare(data.file);
            console.log(data);


        } catch (err: unknown) {
            const message = getErrorMessage(
                err,
                "Unable to load shared file"
            );

            setError(message);
        } finally {
            setLoading(false);
        }
    }, [shareId]);

    useEffect(() => {
        const loadData = () => {
            fetchSharedFile();
        };

        loadData();
    }, [fetchSharedFile]);

    // DOWNLOAD SHARED FILE
    const handleDownload = async (file: SharedFileData["file"]) => {
        try {
            setIsDownloading(true);

            // CLOUDINARY DOWNLOAD
            if (file.provider === "cloudinary") {
                const response = await api.get(
                    `/file/${file._id}/download`
                );

                const { downloadUrl } = response.data.data;

                if (!downloadUrl) {
                    throw new Error("Download URL Not Found");
                }

                const link = document.createElement("a");

                link.href = downloadUrl;
                link.download = file.fileName;
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                document.body.appendChild(link);
                link.click();
                link.remove();

                return;
            }

            // SERVER DOWNLOAD
            const response = await api.get(`/file/${file._id}/download`, { responseType: "blob", });

            const blobUrl = window.URL.createObjectURL(response.data);

            const link = document.createElement("a");

            link.href = blobUrl;
            link.download = file.fileName;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                window.URL.revokeObjectURL(blobUrl);
            }, 1000);

        } catch (error) {
            toast.error(
                getErrorMessage(error, "File Download Failed")
            );
        } finally {
            setIsDownloading(false);
        }
    };

    // LOADING
    if (loading) {
        return (
            <Loading
                fullScreen
                message="Loading Shared File..."
            />
        );
    }

    // ERROR / INVALID SHARE
    if (error || !share) {
        return (
            <div className="min-h-dvh bg-gray-50 flex items-center justify-center p-5">

                <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl shadow-sm p-8 text-center">

                    <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 text-red-500 flex items-center justify-center text-3xl">
                        <i className="ri-file-warning-line" />
                    </div>

                    <h1 className="text-xl font-bold text-gray-900 mt-5">
                        File Not Available
                    </h1>

                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                        {error || "This shared file is unavailable or access has been revoked."}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 h-11 px-6 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold cursor-pointer"
                    >
                        <i className="ri-refresh-line mr-2" />
                        Try Again
                    </button>

                </div>

            </div>
        );
    }

    const fileIcon = getFileIcon(share.file.type);

    return (
        <div className="min-h-dvh bg-gray-50 flex flex-col">
            {/* MAIN */}
            <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-6">
                <div className="w-full max-w-2xl">
                    {/* TOP LABEL */}
                    <div className="text-center mb-7">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold">
                            <i className="ri-share-forward-line" />
                            Shared File
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-4">
                            Your File Is Ready
                        </h1>

                        <p className="text-sm text-gray-500 mt-2">
                            A file has been shared with you. Review the details below and download it.
                        </p>
                    </div>

                    {/* FILE CARD */}
                    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

                        {/* FILE HEADER */}
                        <div className="p-6 sm:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <div className={`w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center text-3xl ${fileIcon.bg} ${fileIcon.color}`}>
                                    <i className={fileIcon.icon} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-purple-600 font-semibold uppercase tracking-wider">
                                        {fileIcon.label}
                                    </p>

                                    <h2 className="text-lg sm:text-xl font-bold text-gray-900 mt-1 break-words capitalize">
                                        {share.file.fileName}
                                    </h2>

                                    <p className="text-sm text-gray-400 mt-1">
                                        {share.file.type.split("/").pop()?.toUpperCase() || "FILE"}
                                        <span className="mx-2">·</span>
                                        {formatFileSize(share.file.size)}
                                    </p>
                                </div>

                                <div className="self-start sm:self-center px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                                    <i className="ri-checkbox-circle-fill" />
                                    Available
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-gray-100" />

                        {/* SHARED BY */}
                        <div className="px-6 sm:px-8 py-5 bg-gray-50/70">

                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                                Shared By
                            </p>

                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-lg font-bold">
                                    {share.user.fullname?.charAt(0).toUpperCase() || "U"}
                                </div>

                                <div>
                                    <p className="text-sm font-bold text-gray-800 capitalize">
                                        {share.user.fullname}
                                    </p>

                                    <p className="text-xs text-gray-400 mt-1">
                                        File owner
                                    </p>
                                </div>
                            </div>

                        </div>

                        <div className="border-t border-gray-100" />

                        {/* FILE INFORMATION */}
                        <div className="p-6 sm:p-8">
                            <h3 className="text-sm font-bold text-gray-800 mb-5">
                                File Information
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
                                {/* FILE SIZE */}
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                        <i className="ri-hard-drive-2-line text-lg" />
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            File Size
                                        </p>

                                        <p className="text-sm font-semibold text-gray-800 mt-1">
                                            {formatFileSize(share.file.size)}
                                        </p>
                                    </div>
                                </div>

                                {/* FILE TYPE */}
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 shrink-0 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                                        <i className="ri-file-list-3-line text-lg" />
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            File Type
                                        </p>

                                        <p className="text-sm font-semibold text-gray-800 mt-1 break-all">
                                            {share.file.type}
                                        </p>
                                    </div>
                                </div>

                                {/* SHARED DATE */}
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 shrink-0 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
                                        <i className="ri-share-line text-lg" />
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Shared At
                                        </p>

                                        <p className="text-sm font-semibold text-gray-800 mt-1">
                                            {moment(share.createdAt).format("DD MMM YYYY")}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-1">
                                            {moment(share.createdAt).format("hh:mm A")}
                                        </p>
                                    </div>
                                </div>

                                {/* UPLOAD DATE */}
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 shrink-0 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                                        <i className="ri-upload-cloud-2-line text-lg" />
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Uploaded At
                                        </p>

                                        <p className="text-sm font-semibold text-gray-800 mt-1">
                                            {moment(share.file.createdAt).format("DD MMM YYYY")}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-1">
                                            {moment(share.file.createdAt).format("hh:mm A")}
                                        </p>
                                    </div>
                                </div>

                                {/* MODIFIED DATE */}
                                <div className="flex items-start gap-3 sm:col-span-2">
                                    <div className="w-9 h-9 shrink-0 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center">
                                        <i className="ri-edit-line text-lg" />
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Last Modified
                                        </p>

                                        <p className="text-sm font-semibold text-gray-800 mt-1">
                                            {moment(share.file.updatedAt).format("DD MMM YYYY")}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-1">
                                            {moment(share.file.updatedAt).format("hh:mm A")}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* DOWNLOAD SECTION */}
                        <div className="px-6 sm:px-8 py-6 bg-purple-50/60 border-t border-purple-100">
                            <button
                                onClick={() => handleDownload(share.file)}
                                disabled={isDownloading}
                                className="w-full h-13 min-h-12 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-purple-200"
                            >
                                <i
                                    className={
                                        isDownloading
                                            ? "ri-loader-4-line animate-spin text-lg"
                                            : "ri-download-cloud-2-line text-lg"
                                    }
                                />

                                {isDownloading ? "Preparing Download..." : "Download File"}
                            </button>

                            <p className="text-center text-xs text-gray-400 mt-3 capitalize">
                                <i className="ri-shield-check-line text-green-600 mr-1" />
                                Secure download provided by {siteName}
                            </p>

                        </div>

                    </div>

                    {/* FOOTER */}
                    <div className="text-center mt-7">
                        <p className="text-xs text-gray-400">
                            This file was shared with you using {siteName}.
                        </p>

                        <p className="text-xs text-gray-300 mt-2">
                            © {new Date().getFullYear()} {siteName}. All rights reserved.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DownloadSharedFile;
