import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { userService } from "./user.service";
import config from "../../config/env";
import AppError from "../../utils/AppError";

export const USER_ROLE = ["attendee", "organizer"] as const;
const registerUser = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const { name, email, password, role } = req.body;

    const errors = [];

    if (!name || name.trim().length === 0) {
        errors.push({
            field: "name",
            message: "Name is required",
        });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push({
            field: "email",
            message: "Please provide a valid email address",
        });
    }

    if (!password) {
        errors.push({
            field: "password",
            message: "Password is required",
        });
    }

    if (role !== undefined && !USER_ROLE.includes(role)) {
        errors.push({
            field: "role",
            message: "Invalid role. Allowed roles are attendee and organizer.",
        });
    }
    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }
    try {
        const result = await userService.registerUserIntoDB({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            role,
        });

        delete result.rows[0].password;

        return sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: result.rows[0],
        });
    } catch (error: any) {
        if (error.code === "23505") {
            return next(new AppError(409, "Email is already registered!"));
        }

        return next(error);
    }
};

const userLogin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        const errors = [];

        if (!email) {
            errors.push({
                field: "email",
                message: "Email is required",
            });
        }
        if (!password) {
            errors.push({
                field: "password",
                message: "Password is required",
            });
        }

        if (errors.length > 0) {
            throw new AppError(400, "Validation Error", errors);
        }
        const result = await userService.loginUserIntoApp({ email, password });

        res.cookie("token", result.token, {
            secure: config.node_env === "production",
            httpOnly: true,
            sameSite: "lax",
            path: "/",
        });

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (error: any) {
        return next(error);
    }
};

export const authController = {
    registerUser,
    userLogin,
};
