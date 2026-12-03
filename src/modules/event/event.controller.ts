import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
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
        return next(error);
    }
};

const getAllEvents = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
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
        return next(error);
    }
};

const getSingleEvent = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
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

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result,
        });
    } catch (error: any) {
        return next(error);
    }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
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
        return next(error);
    }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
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
        return next(error);
    }
};

export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
};
