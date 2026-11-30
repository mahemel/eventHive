import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";

const createEvent = async (req: Request, res: Response) => {
    const organizerId = req.user?.id;

    try {
        const result = await eventService.createEventIntoDB(
            req.body,
            organizerId,
        );

        return sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Event Created Successfully!",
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

export const eventController = {
    createEvent,
};
