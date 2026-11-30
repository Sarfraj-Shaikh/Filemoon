import { Router } from "express";
const userRouter = Router();

// MIDDLEWARES
import { loginValidation, signupValidation } from "../middleware/auth.middleware";

// CONTROLLERS
import { login, logout, session, signup } from "../controller/auth.controller";
import { dashboard } from "../controller/dashboard.controller";

// ROUTES
userRouter.post("/signup", signupValidation, signup);
userRouter.post("/login", loginValidation, login);
userRouter.get("/session", session);
userRouter.get("/logout", logout);
userRouter.get("/dashboard", dashboard);

export default userRouter;