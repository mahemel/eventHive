import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const globalErrorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    console.error(err.stack);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors && { errors: err.errors }),
        });
    }

    res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
};

export default globalErrorHandler;
