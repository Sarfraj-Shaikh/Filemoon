import "dotenv/config";

import express from "express";
import connectDB from "./config/db.config";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import endpoint from "./utils/endpoints/endpoint.util";

const app = express();

// MIDDLEWARES
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors({
    origin: process.env.CLIENT_URI, credentials: true,
}));

app.use(cookieParser());

// DATABASE
connectDB();

// ROUTES
endpoint(app);

// 404 HANDLER
app.use((req, res) => {

    res.status(404).json({
        code: "INVALID_API",
        success: false,
        message: "Invalid Endpoint Request",
    });
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
    console.log(`SERVER IS RUNNING ON ${PORT}`);
});

