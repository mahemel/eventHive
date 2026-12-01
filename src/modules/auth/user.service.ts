import jwt from "jsonwebtoken";
import { pool } from "../../config/db";

import type { IUser } from "./user.interface";
import bcrypt from "bcrypt";
import config from "../../config/env";

const registerUserIntoDB = async (payload: IUser) => {
    const { name, email, password, role } = payload;

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query(
        `
        INSERT INTO users (name, email, password, role) VALUES
        ($1,$2,$3,COALESCE($4, 'attendee')) RETURNING *
        `,
        [name, email, hashedPassword, role],
    );

    return result;
};

const loginUserIntoApp = async (payload: {
    email: string;
    password: string;
}) => {
    const { email, password } = payload;

    const result = await pool.query(
        `SELECT id, name, email, password, role FROM users WHERE email=$1`,
        [email.trim().toLowerCase()],
    );

    if (result.rowCount === 0) {
        throw new Error("Invalid email or password.");
    }

    const userData = result.rows[0];

    const matchPassword = await bcrypt.compare(password, userData.password);
    if (!matchPassword) {
        throw new Error("Invalid email or password.");
    }

    const user = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role,
    };

    const token = jwt.sign(user, config.jwt_secret_key, {
        expiresIn: "1d",
    });

    return { token, user };
};

const getSingleUser = async (id: number) => {
    const userInfo = await pool.query(
        `
        SELECT id,name,email FROM users WHERE id=$1
        `,
        [id],
    );

    return userInfo;
};

export const userService = {
    registerUserIntoDB,
    loginUserIntoApp,
    getSingleUser,
};
