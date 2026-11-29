import type { Response } from "express";

type TResponse<T> = {
    statusCode: number;
    success: boolean;
    message: string;
    data?: T;
    error?: unknown;
};

const sendResponse = <T>(res: Response, response: TResponse<T>) => {
    const { statusCode, success, message, data, error } = response;
    return res.status(statusCode).json({
        success,
        message,
        ...(data !== undefined && { data }),
        ...(error !== undefined && { error }),
    });
};

export default sendResponse;
