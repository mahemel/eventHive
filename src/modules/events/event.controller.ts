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

const getAllEvents = async (req: Request, res: Response) => {
    try {
        const result = await eventService.getAllEventsFromDB();
        if (result.rowCount === 0) {
            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "No events found",
            });
        }

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result.rows,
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
    getAllEvents,
};
