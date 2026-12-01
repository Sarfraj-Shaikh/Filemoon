import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Users from "../model/user.model";
const cookieExpiry = 7 * 24 * 60 * 60 * 1000 // 7 Days

// CREATE NEW USER ACCOUNT
export const signup = async (req: Request, res: Response) => {
    try {

        const { fullname, email, mobile, password } = req.body;

        const user = await Users.findOne({ $or: [{ email }, { mobile }] });

        if (user) {
            return res.status(409).json({
                success: false,
                message: "Email or Mobile No. Already Exists",
            });
        };

        await Users.create({
            fullname,
            email,
            mobile,
            password: await bcrypt.hash(password, 12),
        });

        return res.status(201).json({
            success: true,
            message: "Signup Success",
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("SIGNUP FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// LOGIN USER ACCOUNT
export const login = async (req: Request, res: Response) => {
    try {

        const { email, password } = req.body;

        const user = await Users.findOne({ email });

        // USER NOT FOUND
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid Email or Password",
            });
        };

        const isPassMatch = await bcrypt.compare(password, user.password);

        // WRONG PASSWORD
        if (!isPassMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid Email or Password",
            });
        };

        const payload = {
            fullname: user.fullname,
            email: user.email,
            id: user._id,
            mobile: user.email,
        };

        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET as string,
            { expiresIn: process.env.JWT_EXPIRY as jwt.SignOptions["expiresIn"] }
        );

        // SET TOKEN COOKIE
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "none",
            maxAge: cookieExpiry,
            path: "/",
        });

        return res.status(200).json({
            success: true,
            message: "Login Success",
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("LOGIN FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// VERIFY USER SESSION
export const session = async (req: Request, res: Response) => {
    try {

        const { token } = req.cookies;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Access Token Is Missing",
            });
        };

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET as string);

        if (!decodedToken) {
            return res.status(400).json({
                success: false,
                message: "Invalid Access Token",
            });
        };

        return res.status(200).json({
            success: true,
            message: "Session Verified",
            user: decodedToken,
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("LOGIN FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// LOGOUT USER SESSION
export const logout = async (req: Request, res: Response) => {
    try {

        res.clearCookie("token");

        return res.status(200).json({
            success: true,
            message: "Logout Success",
        });

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("LOGOUT FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};