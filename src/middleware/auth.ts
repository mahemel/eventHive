import type { NextFunction, Request, Response } from "express";
import type { TRole } from "../types";
import sendResponse from "../utils/sendResponse";
import config from "../config";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../db";

const auth = (...roles: TRole[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = req.headers.authorization;
            if (!token) {
                sendResponse(res, {
                    statusCode: 403,
                    success: false,
                    message: "Unauthorized Access!",
                });
            }

            const decode = jwt.verify(
                token as string,
                config.jwt_secret_key,
            ) as JwtPayload;

            const user = await pool.query(
                `SELECT * FROM users WHERE email=$1`,
                [decode.email],
            );

            if (user.rowCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found!",
                });
            }

            //roles = ["admin", "superAdmin", "user"]

            if (roles.length && !roles.includes(user.rows[0].role)) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized Access!",
                });
            }

            req.user = decode;
            // console.log(req.user);
            next();
        } catch (error) {}
    };
};

export default auth;
