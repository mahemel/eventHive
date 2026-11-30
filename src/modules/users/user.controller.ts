import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { userService } from "./user.service";
import { pool } from "../../db";
import config from "../../config";

export const USER_ROLE = ["attendee", "organizer"] as const;
const registerUser = async (req: Request, res: Response) => {
    const { role } = req.body;

    if (role !== undefined && !USER_ROLE.includes(role)) {
        return sendResponse(res, {
            statusCode: 400,
            success: false,
            message: "Invalid role. Allowed roles are attendee and organizer.",
        });
    }
    try {
        const result = await userService.registerUserIntoDB(req.body);

        delete result.rows[0].password;

        return sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: result.rows[0],
        });
    } catch (error: any) {
        if (error.code === "23505") {
            return sendResponse(res, {
                statusCode: 409,
                success: false,
                message: "Email is already registered!",
            });
        }

        return sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error.message,
            error,
        });
    }
};

const userLogin = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Email and password are required.",
            });
        }
        const result = await userService.loginUserIntoApp({ email, password });

        res.cookie("token", result.token, {
            secure: config.node_env === "production",
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            domain: "localhost",
        });

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (error: any) {
        return sendResponse(res, {
            statusCode: 401,
            success: false,
            message: error.message,
        });
    }
};

export const authController = {
    registerUser,
    userLogin,
};
