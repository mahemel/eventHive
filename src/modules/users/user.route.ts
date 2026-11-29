import { Router } from "express";
import { authController } from "./user.controller";

const router = Router();

router.post("/signup", authController.registerUser);

export const userRouter = router;
