import { pool } from "../../db";

import type { IUser } from "./user.interface";
import bcrypt from "bcrypt";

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

export const authService = {
    registerUserIntoDB,
};
