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
        console.log(result);
    } catch (error: any) {
        sendResponse(res, {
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
