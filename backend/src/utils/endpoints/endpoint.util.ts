import { Express } from "express";
import userRouter from "../../router/user.router";
import fileRouter from "../../router/file.router";

const endpoint = (app: Express) => {
    try {
        app.use("/auth", userRouter);
        app.use("/file", fileRouter);
        
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.log(err.message);
        };
    }
};

export default endpoint;