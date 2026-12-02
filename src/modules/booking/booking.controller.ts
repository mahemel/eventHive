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

const getBookedEvents = async (req: Request, res: Response) => {
    try {
        const user = req.user?.id;

        const result = await bookingService.getBookedEventsFromDB(user);

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result,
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

const cancelBooking = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const bookingId = req.params.id;
        const bid = Number(bookingId);

        const result = await bookingService.cancelBookingInDB(bid, userId);

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Booking cancelled successfully",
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
    getBookedEvents,
    cancelBooking,
};
