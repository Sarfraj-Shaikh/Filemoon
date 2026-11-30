
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import moment from "moment";
import Loading from "../../../components/Loading";
import api from "../../../libs/api.lib";
import { isAxiosError } from "axios";

type ShareItem = {
    _id: string;
    createdAt: string | Date;
    updatedAt: string | Date;
    receiverEmail: string;
    user: string;
    file: {
        _id: string;
        fileName: string;
        path: string;
        type: string;
        size: number;
        provider: "server" | "cloudinary";
        publicId: string | null,
        createdAt: string | Date;
        updatedAt: string | Date;
    }
};

// FILE SIZE FORMATTER
const formatFileSize = (bytes: number) => {
    if (!bytes) return "0 KB";

    const units = ["Bytes", "KB", "MB", "GB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));

    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
};

// GET FILES ICON
const getFileIcon = (type: string) => {
    const value = type.toLowerCase();

    if (value.includes("pdf")) {
        return {
            icon: "ri-file-pdf-2-fill",
            color: "text-red-500",
            bg: "bg-red-50",
        };
    };

    if (value.includes("image")) {
        return {
            icon: "ri-image-fill",
            color: "text-blue-500",
            bg: "bg-blue-50",
        };
    };

    if (value.includes("video")) {
        return {
            icon: "ri-video-fill",
            color: "text-purple-500",
            bg: "bg-purple-50",
        };
    };

    if (value.includes("audio")) {
        return {
            icon: "ri-music-2-fill",
            color: "text-pink-500",
            bg: "bg-pink-50",
        };
    };

    if (value.includes("zip") || value.includes("compressed")) {
        return {
            icon: "ri-file-zip-fill",
            color: "text-yellow-600",
            bg: "bg-yellow-50",
        };
    };

    if (
        value.includes("spreadsheet") ||
        value.includes("excel")
    ) {
        return {
            icon: "ri-file-excel-2-fill",
            color: "text-green-600",
            bg: "bg-green-50",
        };
    };

    if (
        value.includes("document") ||
        value.includes("word")
    ) {
        return {
            icon: "ri-file-word-2-fill",
            color: "text-blue-600",
            bg: "bg-blue-50",
        };
    };

    return {
        icon: "ri-file-3-fill",
        color: "text-purple-600",
        bg: "bg-purple-50",
    };
};

const SharedFiles = () => {
    const navigate = useNavigate();

    // MAIN STATES
    const [loading, setLoading] = useState(false);
    const [shares, setShares] = useState<ShareItem[]>([]);
    const [selectedShare, setSelectedShare] = useState<ShareItem | null>(null);

    // MODAL STATES
    const [revokeModalOpen, setRevokeModalOpen] = useState(false);
    const [isRevoking, setIsRevoking] = useState(false);

    // FETCH SHARES
    const fetchData = async () => {
        try {
            setLoading(true);

            const { data } = await api.get("/file/share");
            console.log(data);
            setShares(data?.sharedFiles);

        } catch (err: unknown) {

            // AXIOS ERROR
            if (isAxiosError(err)) {
                if (err.response) {
                    toast.error(err.response?.data?.message || err.response?.status);
                    return;
                } else if (err.request) {
                    toast.error(err.request);
                    return;
                }
            };

            // SYSTEM ERROR
            if (err instanceof Error) {
                toast.error(err.message);
                return;
            };

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadData = () => {
            fetchData();
        };

        loadData();
    }, []);

    // REVOKE FILE SHARE
    const handleRevoke = async () => {
        if (!selectedShare) return;

        try {
            setIsRevoking(true);

            const { data } = await api.delete(`/file/share/${selectedShare._id}`);
            fetchData();
            toast.success(data.message);
            setRevokeModalOpen(false);
            setSelectedShare(null);

        } catch (err: unknown) {

            // AXIOS ERROR
            if (isAxiosError(err)) {
                if (err.response) {
                    toast.error(err.response?.data?.message || err.response?.status);
                    return;
                } else if (err.request) {
                    toast.error(err.request);
                    return;
                }
            };

            // SYSTEM ERROR
            if (err instanceof Error) {
                toast.error(err.message);
                return;
            };

        } finally {
            setIsRevoking(false);
        }
    };

    return (
        <div className="w-full min-h-dvh bg-gray-50 px-4 py-6 sm:px-6 lg:px-10">
            {loading ? (
                <Loading fullScreen message="Loading Shared Files..." />
            ) : (
                <div className="max-w-7xl mx-auto space-y-7">

                    {/* BREADCRUMBS AND PAGE HEADER */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                                <i onClick={() => navigate("/home")} className="ri-home-4-line hover:text-purple-700 cursor-pointer" />
                                <i className="ri-arrow-right-s-line" />
                                <span className="text-purple-700 font-semibold">Shared Files</span>
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900">Shared Files</h1>
                            <p className="text-sm text-gray-500 mt-1">Manage and track files shared with other users.</p>
                        </div>
                    </div>

                    {/* SHARED FILES TABLE */}
                    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                        {/* EMPTY STATE */}
                        {shares.length === 0 ? (
                            <div className="py-16 px-5 text-center">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 text-3xl">
                                    <i className="ri-share-line" />
                                </div>
                                <h3 className="text-base font-bold text-gray-900 mt-4">No Shared Files</h3>
                                <p className="text-sm text-gray-500 mt-1">You haven't shared any files yet.</p>
                                <button onClick={() => navigate("/home/files")} className="mt-5 h-10 px-5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold cursor-pointer">Go to Files</button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[1050px] text-left">
                                    <thead className="bg-gray-50/80">
                                        <tr className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                            <th className="px-6 py-4">File Details</th>
                                            <th className="px-6 py-4">Recipient</th>
                                            <th className="px-6 py-4">Platform</th>
                                            <th className="px-6 py-4">Shared Date & Time</th>
                                            <th className="px-6 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {shares.map((share) => {
                                            const fileIcon = getFileIcon(share?.file?.type);

                                            return (
                                                <tr
                                                    key={share._id}
                                                    className="hover:bg-gray-50/70 transition-colors"
                                                >
                                                    {/* FILE DETAILS */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3 max-w-xs">
                                                            <div className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-xl ${fileIcon.bg} ${fileIcon.color}`}>
                                                                <i className={fileIcon.icon} />
                                                            </div>

                                                            <div className="min-w-0">
                                                                <p className="text-sm font-semibold text-gray-800 truncate capitalize">
                                                                    {share?.file?.fileName}
                                                                </p>
                                                                <p className="text-xs text-gray-400 mt-1">
                                                                    {formatFileSize(share?.file?.size)} · {share?.file?.type.split("/").pop()?.toUpperCase() || "FILE"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* RECIPIENT EMAIL */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                                            <i className="ri-mail-line text-gray-400" />
                                                            <span>{share?.receiverEmail}</span>
                                                        </div>
                                                    </td>

                                                    {/* UPLOAD PLATFORM */}
                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold ${share?.file?.provider === "cloudinary" ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-700"}`}
                                                        >
                                                            <i
                                                                className={share?.file?.provider === "cloudinary" ? "ri-cloud-line" : "ri-server-line"}
                                                            />
                                                            {share?.file?.provider === "cloudinary" ? "Cloudinary" : "Server"}
                                                        </span>
                                                    </td>

                                                    {/* SHARED DATE AND TIME */}
                                                    <td className="px-6 py-4">
                                                        <p className="text-sm font-medium text-gray-700">
                                                            {moment(share.createdAt).format("DD MMM YYYY")}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1"><i className="ri-time-line mr-1" />{moment(share.createdAt).format("hh:mm A")}</p>
                                                    </td>

                                                    {/* ACTIONS */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-end">
                                                            <button
                                                                title="Revoke Share"
                                                                onClick={() => {
                                                                    setSelectedShare(share);
                                                                    setRevokeModalOpen(true);
                                                                }}
                                                                className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                                            >
                                                                <i className="ri-link-unlink-m text-lg" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* REVOKE SHARE CONFIRMATION MODAL */}
                    {revokeModalOpen && (
                        <div
                            onClick={() => setRevokeModalOpen(false)}
                            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                        >
                            <div
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 text-center"
                            >
                                <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-500 flex items-center justify-center text-2xl">
                                    <i className="ri-link-unlink-m" />
                                </div>

                                <h2 className="text-lg font-bold text-gray-900 mt-4">
                                    Revoke File Access?
                                </h2>

                                <p className="text-sm text-gray-500 mt-2">
                                    Are you sure you want to revoke access to <span className="font-semibold text-gray-700">
                                        {selectedShare?.file?.fileName}
                                    </span> for <span className="font-semibold text-gray-700">
                                        {selectedShare?.receiverEmail}
                                    </span>
                                    ?
                                </p>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => setRevokeModalOpen(false)}
                                        disabled={isRevoking}
                                        className="flex-1 h-11 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 cursor-pointer"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={handleRevoke}
                                        disabled={isRevoking}
                                        className="flex-1 h-11 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                    >
                                        <i className="ri-link-unlink-m" />
                                        {isRevoking ? "Revoking..." : "Revoke Access"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SharedFiles;
