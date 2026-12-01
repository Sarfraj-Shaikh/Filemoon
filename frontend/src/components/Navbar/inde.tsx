import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Loading from "../Loading";
import api from "../../libs/api.lib";
import { isAxiosError } from "axios";

const menuList = [
    {
        name: "Dashboard",
        path: "/home",
        icon: "ri-dashboard-line",
    },
    {
        name: "My Files",
        path: "/home/files",
        icon: "ri-folder-3-line",
    },
    {
        name: "History",
        path: "/home/history",
        icon: "ri-history-line",
    },
];

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [logoutLoading, setLogoutLoading] = useState(false);
    const [profileLoading, setProfileLoading] = useState(false);
    const [user, setUser] = useState({
        fullName: "Mo. Sarfraj Shaikh",
        email: "email@example.com",
    })

    // SIDEBAR TOGGLE
    const handleSidebarToggle = () => {
        setSidebarOpen((prev) => !prev);
    };

    // LOGOUT
    const handleLogout = async () => {
        try {
            setLogoutLoading(true);

            const { data } = await api.get("/auth/logout");
            navigate("/");
            console.log(data.message);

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
            setLogoutLoading(false);
        }
    };

    // PROFILE DATA
    const fetchProfileData = async () => {
        try {
            setProfileLoading(true);

            const { data } = await api.get("/auth/session");
            setUser({
                fullName: data?.user?.fullname,
                email: data?.user?.email,
            });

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
            setProfileLoading(false);
        }
    };

    useEffect(() => {
        const loadData = () => {
            fetchProfileData();
        };

        loadData();
    }, []);

    return (
        <>
            {/* NAVBAR */}
            <nav className="sticky top-0 z-40 w-full h-16 sm:h-18 bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-sm flex items-center justify-between px-4 sm:px-6 lg:px-10">

                {/* LEFT SIDE */}
                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => navigate("/home")}
                >
                    <div className="w-10 h-10 rounded-xl bg-purple-700 flex items-center justify-center text-white text-2xl shadow-md shadow-purple-200">
                        <i className="ri-moon-fill" />
                    </div>

                    <p className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight capitalize">
                        {import.meta.env.VITE_SITE_NAME}
                    </p>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex items-center gap-2">

                    {/* LOGOUT BUTTON */}
                    <button
                        type="button"
                        disabled={logoutLoading}
                        onClick={handleLogout}
                        className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-300 cursor-pointer"
                        title="Logout"
                    >
                        {logoutLoading ? (
                            <i className="ri-loader-line text-xl animate-spin" />
                        ) : (
                            <i className="ri-logout-box-r-line text-xl" />
                        )}
                    </button>

                    {/* HAMBURGER MENU */}
                    <button
                        type="button"
                        onClick={handleSidebarToggle}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-300 cursor-pointer ${sidebarOpen ? "bg-purple-100 text-purple-700 rotate-90" : "bg-gray-100 text-gray-700 hover:bg-purple-100 hover:text-purple-700"}`} 
                        aria-label="Toggle sidebar"
                    >
                        <i className={`text-xl transition-all duration-300 ${sidebarOpen ? "ri-close-line" : "ri-menu-3-line"}`} />
                    </button>
                </div>
            </nav>

            {/* SIDEBAR BACKDROP */}
            <div
                onClick={() => setSidebarOpen(false)}
                className={`fixed inset-0 z-40 bg-gray-950/40 backdrop-blur-[2px] transition-all duration-300 ${sidebarOpen ? "visible opacity-100" : "invisible opacity-0"}`}
            />

            {/* SIDEBAR */}
            <aside
                className={`fixed top-0 right-0 z-50 h-dvh w-[290px] sm:w-[320px] bg-white shadow-2xl shadow-gray-900/10 flex flex-col transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "translate-x-full"}`}
            >

                {/* HEADER */}
                <div className="p-5 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <div
                            onClick={() => navigate("/home")}
                            className="flex items-center gap-2 cursor-pointer"
                        >

                            <div className="w-9 h-9 rounded-xl bg-purple-700 flex items-center justify-center text-white text-xl">
                                <i className="ri-moon-fill" />
                            </div>

                            <span className="font-bold text-gray-900 text-base capitalize">
                                {import.meta.env.VITE_SITE_NAME}
                            </span>
                        </div>

                        {/* SIDEBAR CLOSE BUTTON */}
                        <button
                            type="button"
                            onClick={handleSidebarToggle}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all cursor-pointer"
                            aria-label="Close sidebar"
                        >
                            <i className="ri-close-line text-xl" />
                        </button>
                    </div>

                    {/* PROFILE */}
                    {profileLoading ? (<Loading fullScreen={false} message="Loading..." />) : (
                        <div className="flex items-center gap-3 p-3 rounded-2xl bg-purple-50 border border-purple-100">

                            <div className="w-12 h-12 shrink-0 rounded-xl bg-purple-200 flex items-center justify-center text-purple-800 text-2xl overflow-hidden">
                                <i className="ri-user-3-fill" />
                            </div>

                            {/* NAME AND EMAIL */}
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-gray-900 truncate capitalize">
                                    {user.fullName}
                                </p>
                                <p className="text-xs text-gray-500 truncate mt-1">
                                    {user.email}
                                </p>
                            </div>

                            {/* VERIFIED BADGE */}
                            <i className="ri-checkbox-circle-fill text-green-500 text-lg" />
                        </div>
                    )}
                </div>

                {/* MENUS */}
                <div className="flex-1 overflow-y-auto p-4">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-3">
                        Main Menu
                    </p>

                    {/* MENU LIST */}
                    <div className="space-y-1.5">
                        {menuList.map((list, idx) => {
                            const isActive = location.pathname === list.path;
                            return (
                                <Link
                                    key={idx}
                                    to={list.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`group relative w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive ? "bg-purple-700 text-white" : "text-gray-600 hover:bg-purple-50 hover:text-purple-700"}`}
                                >
                                    <i className={`${list.icon} text-xl transition-transform duration-300`} />

                                    <span className="capitalize">{list.name}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* FOOTER */}
                <div className="p-4 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutLoading}
                        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
                    >
                        <i className="ri-logout-box-r-line text-xl" />
                        <span>{logoutLoading ? "Please Wait..." : "Logout"}</span>
                        <i className="ri-arrow-right-line ml-auto text-lg transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Navbar;
