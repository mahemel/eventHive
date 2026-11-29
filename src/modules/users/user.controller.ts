import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./user.service";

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
        const result = await authService.registerUserIntoDB(req.body);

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

export const authController = {
    registerUser,
};
