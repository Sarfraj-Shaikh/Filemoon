import { useEffect, useState } from "react";
import api from "../../../libs/api.lib";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import Loading from "../../../components/Loading";
import { Outlet, useNavigate } from "react-router-dom";

const AuthGuard = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [authenticated, setAuthenticated] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);

            await api.get("/auth/session");
            setAuthenticated(true);

        } catch (err: unknown) {
            setAuthenticated(false);

            // AXIOS ERROR
            if (isAxiosError(err)) {
                if (err.response) {
                    console.error(err.response?.data?.message || err.response?.status);
                    // toast.error(err.response?.data?.message || err.response?.status);
                    return;
                } else if (err.request) {
                    console.error(err.request);
                    // toast.error(err.request);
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
    }, [])

    if (loading) {
        return <Loading fullScreen message="Verifying Session..."/>
    };

    if (authenticated) {
        navigate("/home", { replace: true });
    };

    return <Outlet />
}

export default AuthGuard;
