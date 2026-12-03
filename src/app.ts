import express, {
    type Application,
    type Request,
    type Response,
} from "express";
import sendResponse from "./utils/sendResponse";
import cookieParser from "cookie-parser";
import { userRouter } from "./modules/auth/user.route";
import { eventRouter } from "./modules/event/event.router";
import { bookingRouter } from "./modules/booking/booking.router";
import globalErrorHandler from "./middleware/error.middleware";
import cors from "cors";

const app: Application = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: "http://localhost:5100" }));

app.get("/", (req: Request, res: Response) => {
    return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Welcome to EventHive Server!",
    });
});

app.use("/api/v1/auth", userRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.use(globalErrorHandler);

export default app;
