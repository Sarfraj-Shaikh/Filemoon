import { Router } from "express";
const fileRouter = Router();

// MIDDLEWARES
import { fileValidation, uploadSingleFile } from "../middleware/file.middleware";

// CONTROLLERS
import { deleteFile, downloadFile, getAllFiles, updateFile, uploadFile } from "../controller/file.controller";

import { deleteShareFiles, downloadShareFiles, fetchShareFiles, shareFile } from "../controller/share.controller";

// ROUTES
fileRouter.post("/upload", uploadSingleFile, fileValidation, uploadFile);
fileRouter.get("/:id/download", downloadFile);
fileRouter.get("/all", getAllFiles);
fileRouter.patch("/:id", updateFile);
fileRouter.delete("/:id", deleteFile);

fileRouter.post("/share/:id", shareFile);
fileRouter.get("/share", fetchShareFiles);
fileRouter.delete("/share/:id", deleteShareFiles);
fileRouter.get("/share/:id", downloadShareFiles);

export default fileRouter;

