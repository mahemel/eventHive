import express, {
    type Application,
    type Request,
    type Response,
} from "express";
import sendResponse from "./utils/sendResponse";
import { pool } from "./db";
import bcrypt from "bcrypt";

const app: Application = express();

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
    return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Welcome to EventHive Server!",
    });
});

const USER_ROLE = ["attendee", "organizer"] as const;

app.post("/api/v1/auth/signup", async (req: Request, res: Response) => {
    const { name, email, password, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, 12);

    if (role !== undefined && !USER_ROLE.includes(role)) {
        return sendResponse(res, {
            statusCode: 400,
            success: false,
            message: "Invalid role. Allowed roles are attendee and organizer.",
        });
    }
    try {
        const result = await pool.query(
            `
        INSERT INTO users (name, email, password, role) VALUES
        ($1,$2,$3,COALESCE($4, 'attendee')) RETURNING *
        `,
            [name, email, hashedPassword, role],
        );

        // delete result.rows[0].password;

        return sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Registration completed successfully!",
            data: result.rows[0],
        });
    } catch (error) {
        return sendResponse(res, {
            statusCode: 500,
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Something went wrong!",
            error,
        });
    }
});

export default app;
