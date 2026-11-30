import { useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import api from "../../../libs/api.lib";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [passwordType, setPasswordType] = useState<"password" | "text">("password");
    const [loading, setLoading] = useState(false)

    const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {

            if (!formData) {
                return toast.error("Invalid Request");
            };

            const { email, password } = formData;

            // EMAIL ID VALIDATION
            if (!email || email.trim() === "") {
                return toast.error("Email ID Is Required");

            };

            // PASSWORD VALIDATION
            if (!password || password.trim() === "") {
                return toast.error("Password Is Required");

            };

            handleLogin();

        } catch (err: unknown) {
            if (err instanceof Error) {
                toast.error(err.message);
            };
        }
    };

    const handleLogin = async () => {
        try {
            setLoading(true);

            const payload = {
                email: formData.email,
                password: formData.password,
            };

            const { data } = await api.post("/auth/login", payload);
            toast.success(data?.message);
            navigate("/home");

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

    return (
        <section className="min-h-dvh w-full bg-gray-200 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl shadow-lg shadow-gray-200/50 p-6 sm:p-8">

                {/* HEADER */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">
                        Welcome Back!
                    </h1>
                    <p className="text-sm text-gray-500 mt-2">
                        Sign in to continue to your account.
                    </p>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* EMAIL */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                        </label>

                        <div className="relative">
                            <i className="ri-mail-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />

                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInput}
                                placeholder="Enter your email address"
                                autoComplete="email"
                                className="w-full h-12 pl-11 pr-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-purple-600 focus:ring-4 focus:ring-purple-600/10"
                            />
                        </div>
                    </div>

                    {/* PASSWORD */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label htmlFor="password" className="text-sm font-medium text-gray-700">
                                Password
                            </label>

                            {/* FORGOT PASSWORD */}
                            <a
                                href="/forgot-password"
                                className="text-xs font-semibold text-purple-700 hover:text-purple-800"
                            >
                                Forgot Password?
                            </a>
                        </div>

                        <div className="relative">
                            <i className="ri-lock-2-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />

                            <input
                                id="password"
                                name="password"
                                type={passwordType}
                                value={formData.password}
                                onChange={handleInput}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                className="w-full h-12 pl-11 pr-12 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:border-purple-600 focus:ring-4 focus:ring-purple-600/10"
                            />

                            {/* PASSWORD HIDE/SHOW TOGGLE */}
                            <button
                                type="button"
                                onClick={() => setPasswordType((prev) => prev === "password" ? "text" : "password")
                                }
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-700 text-lg cursor-pointer"
                                aria-label="Toggle password visibility"
                            >
                                <i className={passwordType === "password" ? "ri-eye-off-line" : "ri-eye-line"} />
                            </button>
                        </div>
                    </div>

                    {/* SUBMIT */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                        <i className="ri-login-box-line text-lg" />
                        {loading ? "Please Wait..." : "Sign In"}
                    </button>

                    {/* REGISTER */}
                    <p className="text-sm text-center text-gray-500 pt-2">
                        Don't have an account? <a
                            href="/register"
                            className="font-semibold text-purple-700 hover:text-purple-800"
                        >
                            Sign Up
                        </a>
                    </p>
                </form>
            </div>
        </section>
    );
};

export default Login;
