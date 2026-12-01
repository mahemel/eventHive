import { Router } from "express";
import { authController } from "./user.controller";

const router = Router();

router.post("/signup", authController.registerUser);
router.post("/login", authController.userLogin);

export const userRouter = router;
