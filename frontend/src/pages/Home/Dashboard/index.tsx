import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loading from "../../../components/Loading";
import toast from "react-hot-toast";
import api from "../../../libs/api.lib";
import { isAxiosError } from "axios";
import type { FileInterface, SharedFileInterface, StatsInterface } from "../../../utils/interface/dashboard/dashboard.interface";
import moment from "moment";

const Dashboard = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<StatsInterface[]>([]);
    const [recentFiles, setRecentFiles] = useState<FileInterface[]>([]);
    const [recentShares, setRecentShares] = useState<SharedFileInterface[]>([]);

    const fetchData = async () => {
        try {
            setLoading(true);

            const { data } = await api.get("/auth/dashboard");
            setStats(data?.reports.stats);
            setRecentFiles(data?.files);
            setRecentShares(data?.sharedFiles);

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

    return (
        <div className="w-full min-h-dvh bg-gray-50 px-4 py-6 sm:px-6 lg:px-10">
            {loading ? (
                <Loading fullScreen message="Loading Dashboard Data..." />
            ) : (
                <div className="max-w-7xl mx-auto space-y-7">

                    {/* BREADCRUMBS */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                                <i className="ri-home-4-line" />
                                <i className="ri-arrow-right-s-line" />
                                <span className="text-purple-700 font-semibold">
                                    Dashboard
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold text-gray-900">
                                Dashboard
                            </h1>

                            <p className="text-sm text-gray-500 mt-1">
                                Welcome back! Here's an overview of your cloud storage.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/home/files")}
                            className="h-11 px-5 flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold rounded-xl shadow-md shadow-purple-200 transition-all duration-300 cursor-pointer"
                        >
                            <i className="ri-upload-cloud-2-line text-lg" />
                            Upload File
                        </button>
                    </div>

                    {/* STATS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                        {stats.map((item, idx) => {
                            return (
                                <div
                                    key={item._id || idx}
                                    className="group bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-purple-50 text-purple-700`}>
                                            <i className="ri-file-3-line" />
                                        </div>
                                    </div>

                                    <p className="text-sm text-gray-500 mt-5 capitalize">
                                        {String(item._id).split("/")[0]}
                                    </p>

                                    <div className="flex items-end justify-between gap-2 mt-1">
                                        <h3 className="text-2xl font-bold text-gray-900">
                                            {item?.total ?? 0}
                                        </h3>
                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    {/* RECENT ACTIVITIES */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                        {/* RECENT FILES */}
                        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

                            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-gray-100">
                                <div>
                                    <h2 className="text-base font-bold text-gray-900">
                                        Recent Files
                                    </h2>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Your recently uploaded files
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate("/home/files")}
                                    className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
                                >
                                    View All <i className="ri-arrow-right-line" />
                                </button>
                            </div>

                            <div className="divide-y divide-gray-50">
                                {recentFiles.map((file) => (
                                    <div
                                        key={file?._id}
                                        className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 hover:bg-gray-50 transition-colors"
                                    >

                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 shrink-0 rounded-xl bg-gray-50 flex items-center justify-center text-2xl">
                                                <i className="ri-file-line text-gray-500" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-800 truncate capitalize">
                                                    {file.fileName}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1 uppercase">
                                                    {file.type.split("/")[1]} · {file.size}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="text-xs text-gray-400 shrink-0 text-right capitalize">
                                            {moment(file.createdAt).fromNow()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* RECENT SHARES */}
                        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

                            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-gray-100">
                                <div>
                                    <h2 className="text-base font-bold text-gray-900">
                                        Recent Shares
                                    </h2>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Files you've shared with others
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate("/home/history")}
                                    className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
                                >
                                    View All <i className="ri-arrow-right-line" />
                                </button>
                            </div>

                            <div className="divide-y divide-gray-50">
                                {recentShares.map((share) => (
                                    <div
                                        key={share._id}
                                        className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 shrink-0 rounded-xl bg-gray-50 flex items-center justify-center text-2xl">
                                                <i className="ri-file-line text-gray-500" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-800 truncate capitalize">
                                                    {share?.file?.fileName}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1 truncate lowercase">
                                                    {share.receiverEmail}
                                                </p>
                                            </div>
                                        </div>

                                        <span className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-green-50 text-green-600 capitalize`}>
                                            {moment(share.createdAt).fromNow()}
                                        </span>
                                    </div>
                                ))}
                            </div>

                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Dashboard;
