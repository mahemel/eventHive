import express, {
    type Application,
    type Request,
    type Response,
} from "express";
import sendResponse from "./utils/sendResponse";
import { userRouter } from "./modules/users/user.route";
import cookieParser from "cookie-parser";

const app: Application = express();

app.use(express.json());
app.use(cookieParser());

app.get("/", (req: Request, res: Response) => {
    return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Welcome to EventHive Server!",
    });
});

app.use("/api/v1/auth", userRouter);

export default app;
