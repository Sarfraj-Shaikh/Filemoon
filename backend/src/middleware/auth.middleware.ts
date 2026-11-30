import { NextFunction, Request, Response } from "express";

// SIGNUP VALIDATION
export const signupValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // INVALID REQUEST VALIDATION
        if (!req.body) {
            return res.status(400).json({
                success: false,
                message: "Request Body Is Missing",
            });
        };

        // VALIDATION
        const { fullname, email, mobile, password } = req.body;

        // FULL NAME VALIDATION
        if (!fullname || fullname.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Full Name Is Required",
            });
        };

        // EMAIL ID VALIDATION
        if (!email || email.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Email ID Is Required",
            });
        };

        // MOBILE NUMBER VALIDATION
        if (!mobile || mobile.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Mobile Number Is Required",
            });
        };

        // PASSWORD VALIDATION
        if (!password || password.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Password Is Required",
            });
        };

        next();

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("SIGNUP VALIDATION FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};

// LOGIN VALIDATION
export const loginValidation = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // INVALID REQUEST VALIDATION
        if (!req.body) {
            return res.status(400).json({
                success: false,
                message: "Request Body Is Missing",
            });
        };

        // VALIDATION
        const { email, password } = req.body;

        // EMAIL ID VALIDATION
        if (!email || email.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Email ID Is Required",
            });
        };

        // PASSWORD VALIDATION
        if (!password || password.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Password Is Required",
            });
        };

        next();

    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
            console.log("LOGIN VALIDATION FAILED");

            return res.status(500).json({
                success: false,
                message: err.message,
            });
        };
    }
};