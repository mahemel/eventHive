import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const bookEvent = async (req: Request, res: Response) => {
    try {
        const user = req.user?.id;
        const userId = Number(user);

        const result = await bookingService.bookEventInDB(req.body, userId);

        return sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0],
        });
    } catch (error: any) {
        return sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error.message,
            error: error,
        });
    }
};

export const bookingController = {
    bookEvent,
};
