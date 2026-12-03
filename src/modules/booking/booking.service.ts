import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IBooking } from "./booking.interface";

const bookEventInDB = async (payload: IBooking, userId: number) => {
    const { event_id, tickets_booked } = payload;

    const errors = [];
    if (typeof event_id !== "number") {
        errors.push({
            field: "event_id",
            message: "Event id is required",
        });
    }

    if (typeof tickets_booked !== "number") {
        errors.push({
            field: "tickets_booked",
            message: "Number of ticket is required",
        });
    }
    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }

    const eventInfo = await pool.query(
        `
        SELECT * FROM events WHERE id=$1`,
        [event_id],
    );
    if (eventInfo.rowCount === 0) {
        throw new AppError(404, "Event not found");
    }

    if (tickets_booked < 1) {
        throw new AppError(400, "Invalid ticket amount");
    }

    const eventDetail = eventInfo.rows[0];
    const { organizer_id, date, available_seats, price } = eventDetail;

    if (userId === Number(organizer_id)) {
        throw new AppError(403, "Organizers cannot book their own events");
    }

    if (new Date(date) < new Date()) {
        throw new AppError(400, "The event has already started");
    }

    if (tickets_booked > available_seats) {
        throw new AppError(400, "Insufficient seats");
    }

    const total_price = tickets_booked * price;

    const seatResult = await pool.query(
        `
        UPDATE events SET
        available_seats=available_seats - $1,
        updated_at= NOW() 
        WHERE id=$2`,
        [tickets_booked, event_id],
    );

    const bookingResult = await pool.query(
        `
        INSERT INTO bookings
        (event_id, attendee_id,tickets_booked,total_price,status)
        
        VALUES ($1, $2, $3, $4, 'confirmed') RETURNING *`,
        [event_id, userId, tickets_booked, total_price],
    );

    return bookingResult;
};

const getBookedEventsFromDB = async (userId: number) => {
    const result = await pool.query(
        `
        SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at, e.id as event_id, e.title, e.description,e.date, e.location FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.attendee_id=$1 ORDER BY b.created_at ASC`,
        [userId],
    );

    if (result.rowCount === 0) {
        throw new AppError(404, "No bookings found for this user");
    }

    const data = result.rows.map((row) => {
        return {
            id: row.id,
            event: {
                id: row.event_id,
                title: row.title,
                description: row.description,
                date: row.date,
                location: row.location,
            },
            tickets_booked: row.tickets_booked,
            total_price: row.total_price,
            status: row.status,
            created_at: row.created_at,
        };
    });

    return data;
};

const cancelBookingInDB = async (bookingId: number, userId: number) => {
    const bookingResult = await pool.query(
        `
        SELECT * FROM bookings WHERE id=$1`,
        [bookingId],
    );
    if (bookingResult.rowCount === 0) {
        throw new AppError(404, "Booking not found");
    }
    if (bookingResult.rows[0].attendee_id !== userId) {
        throw new AppError(
            403,
            "You are not authorized to cancel this booking",
        );
    }

    const bookingDetail = bookingResult.rows[0];
    const { event_id, tickets_booked, status } = bookingDetail;

    if (status === "cancelled") {
        throw new AppError(409, "Booking is already cancelled");
    }

    const eventResult = await pool.query(
        `
        UPDATE bookings SET status='cancelled', updated_at=NOW() WHERE id=$1 RETURNING *`,
        [bookingId],
    );

    const seatResult = await pool.query(
        `
        UPDATE events SET available_seats=available_seats + $1, updated_at=NOW() WHERE id=$2`,
        [tickets_booked, event_id],
    );

    return eventResult;
};

export const bookingService = {
    bookEventInDB,
    getBookedEventsFromDB,
    cancelBookingInDB,
};
