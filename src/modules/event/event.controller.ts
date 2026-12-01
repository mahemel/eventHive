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

const getSingleEvent = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const eid = Number(id);

        if (!Number.isInteger(eid) || eid <= 0) {
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Invalid event ID!",
            });
        }
        const result = await eventService.getSingleEventFromBD(eid);

        if (!result) {
            return sendResponse(res, {
                statusCode: 404,
                success: false,
                message: "Event not found!",
            });
        }

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result,
        });
    } catch (error: any) {
        return sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error.message,
        });
    }
};

const updateEvent = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;
        const eid = Number(id);

        const result = await eventService.updateEventInDB(
            req.body,
            eid,
            userId,
        );

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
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

const deleteEvent = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;
        const eid = Number(id);

        const result = await eventService.deleteEventFromDB(eid, userId);

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null,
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
    getSingleEvent,
    updateEvent,
    deleteEvent,
};
