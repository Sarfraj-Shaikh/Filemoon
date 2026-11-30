import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import moment from "moment";
import { isAxiosError } from "axios";
import Loading from "../../../components/Loading";
import api from "../../../libs/api.lib";
import type { FileForm, FileItem, FilesResponse } from "../../../utils/interface/files/file.interface";

const MAX_FILE_SIZE = Number(import.meta.env.VITE_MAX_FILE_SIZE) || 2 * 1024 * 1024;

const initialForm: FileForm = {
    file: null,
    fileName: "",
    provider: "cloudinary",
};

// FORMAT FILE SIZE
const formatFileSize = (bytes: number): string => {
    if (!bytes) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );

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

// ERROR MESSAGES
const getErrorMessage = (error: unknown, fallback: string) => {
    if (isAxiosError(error)) {
        return error.response?.data?.message || fallback;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return fallback;
};

const Files = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // FILE STATES
    const [files, setFiles] = useState<FileItem[]>([]);
    const [totalFiles, setTotalFiles] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);

    // LOADING STATES
    const [loading, setLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // MODAL STATES
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    // SELECTED FILE
    const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);

    // SHARE MODAL
    const [shareModalOpen, setShareModalOpen] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [receiverEmail, setReceiverEmail] = useState("");

    // OPEN SHARE MODAL
    const openShareModal = (file: FileItem) => {
        setSelectedFile(file);
        setReceiverEmail("");
        setShareModalOpen(true);
    };

    // CLOSE SHARE MODAL
    const closeShareModal = () => {
        if (isSharing) return;

        setShareModalOpen(false);
        setReceiverEmail("");
        setSelectedFile(null);
    };

    // SHARE FILE
    const handleShare = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!selectedFile) return;

        const email = receiverEmail.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            toast.error("Receiver email is required");
            return;
        }

        if (!emailRegex.test(email)) {
            toast.error("Please Enter a Valid Email Address");
            return;
        }

        try {
            setIsSharing(true);

            const response = await api.post(`/file/share/${selectedFile._id}`, { email });
            toast.success(response.data.message || "File Shared Successfully");

            setShareModalOpen(false);
            setReceiverEmail("");
            setSelectedFile(null);

        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to share file"));
        } finally {
            setIsSharing(false);
        }
    };

    // FORM
    const [formData, setFormData] = useState<FileForm>(initialForm);

    // FETCH FILES
    const fetchFiles = useCallback(async (page = 1, append = false) => {
        try {

            if (page === 1) {
                setLoading(true);
            } else {
                setIsLoadingMore(true);
            }

            const response = await api.get<FilesResponse>(`/file/all?page=${page}&limit=10`);
            const result = response.data.data;

            setFiles((previous) =>
                append
                    ? [
                        ...previous,
                        ...result.files.filter((newFile) =>
                            !previous.some((oldFile) =>
                                oldFile._id === newFile._id
                            )),
                    ]
                    : result.files
            );

            setTotalFiles(result.totalFiles);
            setCurrentPage(result.currentPage);
            setHasNextPage(result.hasNextPage);

        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to fetch files"));
        } finally {
            setLoading(false);
            setIsLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        const loadData = () => {
            fetchFiles(1);
        };

        loadData();
    }, [fetchFiles]);

    // FILE SELECTION
    const handleFileSelection = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            toast.error(`Maximum file size is ${formatFileSize(MAX_FILE_SIZE)}`);
            event.target.value = "";
            return;
        };

        setFormData((previous) => ({
            ...previous,
            file,
            fileName: file.name,
        }));
    };

    // RESET FORM
    const resetForm = () => {
        setFormData(initialForm);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        };
    };

    // CLOSE ADD MODAL
    const closeAddModal = () => {
        if (isUploading) return;

        setAddModalOpen(false);
        resetForm();
    };

    // UPLOAD FILE
    const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!formData.file) {
            toast.error("Please select a file");
            return;
        }

        if (!formData.fileName.trim()) {
            toast.error("File name is required");
            return;
        }

        try {
            setIsUploading(true);

            const form = new FormData();

            form.append("file", formData.file);
            form.append("filename", formData.fileName.trim());
            form.append("provider", formData.provider);

            const response = await api.post("/file/upload", form);
            toast.success(response.data.message);
            setAddModalOpen(false);
            resetForm();
            await fetchFiles(1);

        } catch (error) {
            toast.error(getErrorMessage(error, "File Upload Failed"));
        } finally {
            setIsUploading(false);
        }
    };

    // OPEN EDIT MODAL
    const openEditModal = (file: FileItem) => {
        setSelectedFile(file);

        setFormData({
            ...initialForm,
            fileName: file.fileName,
        });

        setEditModalOpen(true);
    };

    // UPDATE FILE
    const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!selectedFile) return;

        if (!formData.fileName.trim()) {
            toast.error("File name is required");
            return;
        };

        try {
            setIsUpdating(true);

            const response = await api.patch(`/file/${selectedFile._id}`, { fileName: formData.fileName.trim(), });

            toast.success(response.data.message);
            setEditModalOpen(false);
            setSelectedFile(null);
            await fetchFiles(1);

        } catch (error) {
            toast.error(
                getErrorMessage(error, "Unable to update file")
            );
        } finally {
            setIsUpdating(false);
        }
    };

    // DELETE FILE
    const handleDelete = async () => {
        if (!selectedFile) return;

        try {
            setIsDeleting(true);

            const response = await api.delete(`/file/${selectedFile._id}`);
            toast.success(response.data.message);
            setDeleteModalOpen(false);
            setSelectedFile(null);
            await fetchFiles(1);

        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to delete file"));
        } finally {
            setIsDeleting(false);
        }
    };

    // DOWNLOAD FILE
    const handleDownload = async (file: FileItem) => {
        try {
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

            const blobUrl = window.URL.createObjectURL(
                response.data
            );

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
        }
    };

    // LOAD MORE
    const handleLoadMore = () => {
        if (!hasNextPage || isLoadingMore) return;

        fetchFiles(currentPage + 1, true);
    };

    // STATISTICS
    const totalStorage = useMemo(() => {
        return files.reduce((total, file) => total + file.size, 0);
    }, [files]);

    const fileTypes = useMemo(() => {
        return new Set(files.map((file) => file.type)).size;
    }, [files]);

    // RENDER
    if (loading) {
        return (
            <Loading
                fullScreen
                message="Loading Files..."
            />
        );
    };

    return (
        <div className="w-full min-h-dvh bg-gray-50 px-4 py-6 sm:px-6 lg:px-10">
            <div className="max-w-7xl mx-auto space-y-7">

                {/* HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                            <i
                                onClick={() => navigate("/home")}
                                className="ri-home-4-line hover:text-purple-700 cursor-pointer"
                            />

                            <i className="ri-arrow-right-s-line" />

                            <span className="text-purple-700 font-semibold">
                                Files
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold text-gray-900">
                            All Files
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            Manage and organize your uploaded files.
                        </p>
                    </div>

                    <button
                        onClick={() => setAddModalOpen(true)}
                        className="h-11 px-5 flex items-center gap-2 bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold rounded-xl shadow-md transition cursor-pointer"
                    >
                        <i className="ri-upload-cloud-2-line text-lg" />
                        Add File
                    </button>

                </div>

                {/* STATISTICS */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        {
                            name: "Total Files",
                            value: totalFiles,
                            icon: "ri-file-3-line",
                            color: "bg-purple-50 text-purple-700",
                        },
                        {
                            name: "Loaded Storage",
                            value: formatFileSize(totalStorage),
                            icon: "ri-hard-drive-2-line",
                            color: "bg-blue-50 text-blue-600",
                        },
                        {
                            name: "File Types",
                            value: fileTypes,
                            icon: "ri-folder-chart-line",
                            color: "bg-green-50 text-green-600",
                        },
                    ].map((item) => (
                        <div
                            key={item.name}
                            className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4"
                        >
                            <div className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-2xl ${item.color}`}>
                                <i className={item.icon} />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    {item.name}
                                </p>

                                <h3 className="text-xl font-bold text-gray-900 mt-1">
                                    {item.value}
                                </h3>
                            </div>
                        </div>
                    ))}

                </div>

                {/* FILES TABLE */}
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

                    {/* EMPTY STATE */}
                    {files.length === 0 ? (
                        <div className="py-16 px-5 text-center">
                            <div className="w-16 h-16 mx-auto rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 text-3xl">
                                <i className="ri-folder-open-line" />
                            </div>

                            <h3 className="text-base font-bold text-gray-900 mt-4">
                                No Files Found
                            </h3>

                            <button
                                onClick={() => setAddModalOpen(true)}
                                className="mt-5 px-5 h-10 rounded-xl bg-purple-700 text-white text-sm font-semibold cursor-pointer"
                            >
                                Upload File
                            </button>

                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[800px] text-left">
                                <thead className="bg-gray-50/80">
                                    <tr className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                        <th className="px-6 py-4">File Name</th>
                                        <th className="px-6 py-4">File Size</th>
                                        <th className="px-6 py-4">File Type</th>
                                        <th className="px-6 py-4">Storage</th>
                                        <th className="px-6 py-4">Uploaded At</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {files.map((file) => {

                                        const fileIcon = getFileIcon(file.type);

                                        return (
                                            <tr
                                                key={file._id}
                                                className="hover:bg-gray-50/70 transition-colors"
                                            >

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3 max-w-xs">
                                                        {/* FILE ICON */}
                                                        <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-xl ${fileIcon.bg} ${fileIcon.color}`}>
                                                            <i className={fileIcon.icon} />
                                                        </div>

                                                        {/* FILE NAME */}
                                                        <p className="text-sm font-semibold text-gray-800 truncate capitalize">
                                                            {file.fileName}
                                                        </p>
                                                    </div>
                                                </td>

                                                {/* FILE SIZE */}
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {formatFileSize(file.size)}
                                                </td>

                                                {/* FILE TYPE */}
                                                <td className="px-6 py-4">
                                                    <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold">
                                                        {file.type.split("/").pop()?.toUpperCase() || "FILE"}
                                                    </span>
                                                </td>

                                                {/* STORAGE PROVIDER */}
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${file.provider === "cloudinary" ? "bg-blue-50 text-blue-600" : "bg-green-50 text-green-600"}`}
                                                    >
                                                        {file.provider}
                                                    </span>
                                                </td>

                                                {/* UPLOADED AT */}
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {moment(file.createdAt).format("DD MMM YYYY")}
                                                </td>

                                                {/* ACTIONS */}
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-1">
                                                        {/* EDIT/UPDATE */}
                                                        <button
                                                            title="Edit"
                                                            onClick={() => openEditModal(file)}
                                                            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:bg-purple-50 hover:text-purple-700 cursor-pointer"
                                                        >
                                                            <i className="ri-edit-line text-lg" />
                                                        </button>

                                                        {/* DOWNLOAD */}
                                                        <button
                                                            title="Open / Download"
                                                            onClick={() => handleDownload(file)}
                                                            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                                                        >
                                                            <i className="ri-download-line text-lg" />
                                                        </button>

                                                        {/* SHARE */}
                                                        <button
                                                            title="Share File"
                                                            onClick={() => openShareModal(file)}
                                                            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:bg-green-50 hover:text-green-600 cursor-pointer"
                                                        >
                                                            <i className="ri-share-forward-line text-lg" />
                                                        </button>

                                                        {/* DELETE */}
                                                        <button
                                                            title="Delete"
                                                            onClick={() => {
                                                                setSelectedFile(file);
                                                                setDeleteModalOpen(true);
                                                            }}
                                                            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                                        >
                                                            <i className="ri-delete-bin-line text-lg" />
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

                    {/* LOAD MORE */}
                    {hasNextPage && files.length > 0 && (
                        <div className="p-5 border-t border-gray-100 flex justify-center">
                            <button
                                onClick={handleLoadMore}
                                disabled={isLoadingMore}
                                className="h-10 px-5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-purple-50 hover:border-purple-200 hover:text-purple-700 disabled:opacity-50 cursor-pointer"
                            >
                                {isLoadingMore ? (
                                    <>
                                        <i className="ri-loader-4-line animate-spin mr-2" />
                                        Loading...
                                    </>
                                ) : (
                                    <>
                                        <i className="ri-more-line mr-2" />
                                        Load More
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                </div>

                {/* UPLOAD MODAL */}
                {addModalOpen && (
                    <div
                        onClick={closeAddModal}
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                    >

                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >

                            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">

                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Upload New File
                                    </h2>

                                    <p className="text-xs text-gray-400 mt-1">
                                        Select and upload your file
                                    </p>
                                </div>

                                <button
                                    onClick={closeAddModal}
                                    disabled={isUploading}
                                    className="w-9 h-9 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-500 flex items-center justify-center cursor-pointer disabled:opacity-50"
                                >
                                    <i className="ri-close-line text-xl" />
                                </button>

                            </div>

                            <form
                                onSubmit={handleUpload}
                                className="p-6 space-y-5"
                            >

                                {/* FILE SELECTOR */}

                                <div>

                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Choose File <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        hidden
                                        onChange={handleFileSelection}
                                        disabled={isUploading}
                                    />

                                    {formData.file ? (

                                        <div className="flex items-center gap-3 p-4 border border-purple-200 bg-purple-50 rounded-xl">

                                            <i className={`${getFileIcon(formData.file.type).icon} text-3xl ${getFileIcon(formData.file.type).color}`} />

                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-gray-800 truncate">
                                                    {formData.file.name}
                                                </p>

                                                <p className="text-xs text-gray-500 mt-1">
                                                    {formatFileSize(formData.file.size)}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={isUploading}
                                                onClick={() => {
                                                    setFormData((previous) => ({
                                                        ...previous,
                                                        file: null,
                                                        fileName: "",
                                                    }));

                                                    if (fileInputRef.current) {
                                                        fileInputRef.current.value = "";
                                                    }
                                                }}
                                                className="text-gray-400 hover:text-red-500 cursor-pointer"
                                            >
                                                <i className="ri-delete-bin-line text-lg" />
                                            </button>

                                        </div>

                                    ) : (

                                        <button
                                            type="button"
                                            disabled={isUploading}
                                            onClick={() => fileInputRef.current?.click()}
                                            className="w-full border-2 border-dashed border-gray-200 hover:border-purple-400 rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                            <i className="ri-upload-cloud-2-line text-4xl text-purple-600" />

                                            <p className="text-sm font-semibold text-gray-700 mt-3">
                                                Click to select a file
                                            </p>

                                            <p className="text-xs text-gray-400 mt-1">
                                                Maximum file size: {formatFileSize(MAX_FILE_SIZE)}
                                            </p>
                                        </button>

                                    )}

                                </div>

                                {/* FILE NAME */}

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        File Name
                                    </label>

                                    <input
                                        type="text"
                                        value={formData.fileName}
                                        onChange={(e) =>
                                            setFormData((previous) => ({
                                                ...previous,
                                                fileName: e.target.value,
                                            }))
                                        }
                                        placeholder="Enter file name"
                                        disabled={isUploading}
                                        className="w-full h-11 px-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                                    />
                                </div>

                                {/* STORAGE PROVIDER */}

                                <div>
                                    <p className="text-sm font-semibold text-gray-700 mb-3">
                                        Select Storage Provider
                                    </p>

                                    <div className="grid grid-cols-2 gap-3">

                                        <button
                                            type="button"
                                            disabled={isUploading}
                                            onClick={() =>
                                                setFormData((previous) => ({
                                                    ...previous,
                                                    provider: "server",
                                                }))
                                            }
                                            className={`h-12 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all disabled:opacity-50 ${formData.provider === "server"
                                                ? "border-purple-500 bg-purple-50 text-purple-700"
                                                : "border-gray-200 text-gray-500 hover:bg-gray-50"
                                                }`}
                                        >
                                            <i className="ri-server-line text-lg" />
                                            Server
                                        </button>

                                        <button
                                            type="button"
                                            disabled={isUploading}
                                            onClick={() =>
                                                setFormData((previous) => ({
                                                    ...previous,
                                                    provider: "cloudinary",
                                                }))
                                            }
                                            className={`h-12 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-all disabled:opacity-50 ${formData.provider === "cloudinary"
                                                ? "border-purple-500 bg-purple-50 text-purple-700"
                                                : "border-gray-200 text-gray-500 hover:bg-gray-50"
                                                }`}
                                        >
                                            <i className="ri-cloud-line text-lg" />
                                            Cloudinary
                                        </button>

                                    </div>
                                </div>

                                {/* ACTIONS */}

                                <div className="flex justify-end gap-3 pt-2">

                                    <button
                                        type="button"
                                        onClick={closeAddModal}
                                        disabled={isUploading}
                                        className="h-11 px-5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 disabled:opacity-50 cursor-pointer"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={isUploading || !formData.file}
                                        className="h-11 px-5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                                    >
                                        <i className={isUploading ? "ri-loader-4-line animate-spin" : "ri-upload-cloud-2-line"} />

                                        {isUploading ? "Uploading..." : "Upload File"}
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}

                {/* EDIT MODAL */}
                {editModalOpen && selectedFile && (
                    <div
                        onClick={() => {
                            if (!isUpdating) {
                                setEditModalOpen(false);
                            }
                        }}
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                    >

                        <form
                            onSubmit={handleUpdate}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >

                            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">

                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Rename File
                                    </h2>

                                    <p className="text-xs text-gray-400 mt-1">
                                        Update your file name
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() => setEditModalOpen(false)}
                                    className="w-9 h-9 rounded-lg bg-gray-50 text-gray-500 flex items-center justify-center cursor-pointer"
                                >
                                    <i className="ri-close-line text-xl" />
                                </button>

                            </div>

                            <div className="p-6 space-y-5">

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        File Name
                                    </label>

                                    <input
                                        type="text"
                                        value={formData.fileName}
                                        onChange={(e) =>
                                            setFormData((previous) => ({
                                                ...previous,
                                                fileName: e.target.value,
                                            }))
                                        }
                                        disabled={isUpdating}
                                        className="w-full h-11 px-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-purple-500"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">

                                    <div className="p-3 bg-gray-50 rounded-xl">
                                        <p className="text-xs text-gray-400">
                                            File Size
                                        </p>

                                        <p className="text-sm font-semibold mt-1">
                                            {formatFileSize(selectedFile.size)}
                                        </p>
                                    </div>

                                    <div className="p-3 bg-gray-50 rounded-xl">
                                        <p className="text-xs text-gray-400">
                                            File Type
                                        </p>

                                        <p className="text-sm font-semibold mt-1 truncate">
                                            {selectedFile.type}
                                        </p>
                                    </div>

                                </div>

                                <div className="flex justify-end gap-3">

                                    <button
                                        type="button"
                                        disabled={isUpdating}
                                        onClick={() => setEditModalOpen(false)}
                                        className="h-11 px-5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 cursor-pointer"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={isUpdating}
                                        className="h-11 px-5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                                    >
                                        <i className={isUpdating ? "ri-loader-4-line animate-spin" : "ri-save-line"} />
                                        {isUpdating ? "Saving..." : "Save Changes"}
                                    </button>

                                </div>

                            </div>

                        </form>

                    </div>

                )}

                {/* SHARE FILE MODAL */}
                {shareModalOpen && selectedFile && (
                    <div
                        onClick={closeShareModal}
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <form
                            onSubmit={handleShare}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >

                            {/* HEADER */}
                            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">

                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Share File
                                    </h2>

                                    <p className="text-xs text-gray-400 mt-1">
                                        Share your file with another user
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeShareModal}
                                    disabled={isSharing}
                                    className="w-9 h-9 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-500 flex items-center justify-center cursor-pointer disabled:opacity-50"
                                >
                                    <i className="ri-close-line text-xl" />
                                </button>

                            </div>

                            <div className="p-6 space-y-5">

                                {/* FILE DETAILS */}
                                <div>
                                    <p className="text-sm font-semibold text-gray-700 mb-3">
                                        File Details
                                    </p>

                                    <div className="p-4 border border-purple-100 bg-purple-50/60 rounded-xl">

                                        <div className="flex items-center gap-3">

                                            {(() => {
                                                const fileIcon = getFileIcon(selectedFile.type);

                                                return (
                                                    <div className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-2xl ${fileIcon.bg} ${fileIcon.color}`}>
                                                        <i className={fileIcon.icon} />
                                                    </div>
                                                );
                                            })()}

                                            <div className="flex-1 min-w-0">

                                                <p className="text-sm font-bold text-gray-800 truncate">
                                                    {selectedFile.fileName}
                                                </p>

                                                <p className="text-xs text-gray-500 mt-1">
                                                    {formatFileSize(selectedFile.size)}
                                                </p>

                                            </div>

                                            <i className="ri-checkbox-circle-fill text-green-500 text-xl" />

                                        </div>

                                        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-purple-100">

                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    File Type
                                                </p>

                                                <p className="text-xs font-semibold text-gray-700 mt-1 truncate">
                                                    {selectedFile.type || "Unknown"}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    Storage Provider
                                                </p>

                                                <p className="text-xs font-semibold text-gray-700 mt-1 capitalize">
                                                    {selectedFile.provider}
                                                </p>
                                            </div>

                                        </div>

                                    </div>
                                </div>

                                {/* RECEIVER EMAIL */}
                                <div>

                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Receiver Email
                                        <span className="text-red-500 ml-1">*</span>
                                    </label>

                                    <div className="relative">

                                        <i className="ri-mail-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />

                                        <input
                                            type="email"
                                            value={receiverEmail}
                                            onChange={(e) => setReceiverEmail(e.target.value)}
                                            placeholder="example@gmail.com"
                                            required
                                            disabled={isSharing}
                                            autoFocus
                                            className="w-full h-12 pl-11 pr-4 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:opacity-50"
                                        />

                                    </div>

                                    <p className="text-xs text-gray-400 mt-2">
                                        Enter the email address of the person you want to share this file with.
                                    </p>

                                </div>

                                {/* INFO */}
                                <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl">

                                    <i className="ri-information-line text-blue-600 text-lg mt-0.5" />

                                    <p className="text-xs text-blue-700 leading-relaxed">
                                        Make sure the receiver's email address is correct before sharing this file.
                                    </p>

                                </div>

                                {/* ACTIONS */}
                                <div className="flex justify-end gap-3 pt-2">

                                    <button
                                        type="button"
                                        onClick={closeShareModal}
                                        disabled={isSharing}
                                        className="h-11 px-5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={isSharing || !receiverEmail.trim()}
                                        className="h-11 px-5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer transition"
                                    >
                                        <i className={isSharing ? "ri-loader-4-line animate-spin" : "ri-share-forward-line"} />

                                        {isSharing ? "Sending..." : "Send File"}

                                    </button>

                                </div>

                            </div>

                        </form>
                    </div>
                )}

                {/* DELETE CONFIRMATION */}
                {deleteModalOpen && selectedFile && (
                    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">

                        <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 text-center">

                            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-500 flex items-center justify-center text-2xl">
                                <i className="ri-delete-bin-line" />
                            </div>

                            <h2 className="text-lg font-bold text-gray-900 mt-4">
                                Delete File?
                            </h2>

                            <p className="text-sm text-gray-500 mt-2">
                                Are you sure you want to permanently delete{" "}
                                <span className="font-semibold text-gray-700">
                                    {selectedFile.fileName}
                                </span>
                                ? This action cannot be undone.
                            </p>

                            <div className="flex gap-3 mt-6">

                                <button
                                    onClick={() => setDeleteModalOpen(false)}
                                    disabled={isDeleting}
                                    className="flex-1 h-11 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 cursor-pointer disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className="flex-1 h-11 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    <i className={isDeleting ? "ri-loader-4-line animate-spin" : "ri-delete-bin-line"} />
                                    {isDeleting ? "Deleting..." : "Delete"}
                                </button>

                            </div>

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
};

export default Files;
