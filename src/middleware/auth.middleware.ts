import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { TRole } from "../types";
import sendResponse from "../utils/sendResponse";
import config from "../config/env";
import { pool } from "../config/db";

const auth = (...roles: TRole[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const authorization = req.headers.authorization;

        const token = authorization?.startsWith("Bearer ")
            ? authorization.slice(7).trim()
            : authorization?.trim();

        if (!token) {
            return sendResponse(res, {
                statusCode: 401,
                success: false,
                message: "Authentication required!",
            });
        }

        let decoded: JwtPayload;
        try {
            const verified = jwt.verify(token, config.jwt_secret_key);

            if (
                typeof verified === "string" ||
                typeof verified.id !== "number" ||
                verified.id <= 0
            ) {
                return sendResponse(res, {
                    statusCode: 401,
                    success: false,
                    message: "Invalid token!",
                });
            }

            decoded = verified;
        } catch {
            return sendResponse(res, {
                statusCode: 401,
                success: false,
                message: "Invalid or expired token!",
            });
        }
        try {
            const user = await pool.query(`SELECT * FROM users WHERE id=$1`, [
                decoded.id,
            ]);

            if (user.rowCount === 0) {
                return sendResponse(res, {
                    statusCode: 401,
                    success: false,
                    message: "Invalid authentication!",
                });
            }

            if (roles.length && !roles.includes(user.rows[0].role)) {
                return sendResponse(res, {
                    statusCode: 403,
                    success: false,
                    message: "You are not authorized to perform this action!",
                });
            }

            req.user = {
                id: user.rows[0].id,
                role: user.rows[0].role,
            };
            next();
        } catch (error: any) {
            return next(error);
        }
    };
};

export default auth;
