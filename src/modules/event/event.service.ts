import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

const createEventIntoDB = async (payload: IEvent, organizer_id: number) => {
    const { title, description, category, date, location, total_seats, price } =
        payload;
    const result = await pool.query(
        `
        INSERT INTO events 
        (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES
    ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        `,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            total_seats,
            price,
            organizer_id,
        ],
    );

    return result;
};

const getAllEventsFromDB = async () => {
    const result = await pool.query(`
        SELECT * FROM events
        `);
    return result;
};
const getSingleEventFromBD = async (eid: number) => {
    const result = await pool.query(
        `
        SELECT * FROM events WHERE id=$1
        `,
        [eid],
    );
    if (result.rowCount === 0) {
        throw new Error("Event not found");
    }

    const user_id = result.rows[0].organizer_id;

    const userInfo = await pool.query(
        `
        SELECT id,name,email FROM users WHERE id=$1
        `,
        [user_id],
    );

    const {
        id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
        created_at,
        updated_at,
    } = result.rows[0];

    const eventData = {
        id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id,
        organizer: {
            id: userInfo.rows[0].id,
            name: userInfo.rows[0].name,
            email: userInfo.rows[0].email,
        },
        created_at,
        updated_at,
    };

    return eventData;
};

const updateEventInDB = async (payload: IEvent, id: number, userId: number) => {
    const { title, description, category, date, location, total_seats, price } =
        payload;

    const targetEvent = await pool.query(
        `
        SELECT * FROM events WHERE id=$1
        `,
        [id],
    );

    if (targetEvent.rowCount === 0) {
        throw new Error("Event not found");
    }

    if (userId !== targetEvent.rows[0].organizer_id) {
        throw new Error("You are not authorized to update this event");
    }
    const bookedEvents = await pool.query(
        `
        SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'
        `,
        [id],
    );
    let totalBookedSeats = 0;

    if (bookedEvents.rowCount !== 0) {
        totalBookedSeats = bookedEvents.rows.reduce(
            (acc, booking) => acc + booking.tickets_booked,
            0,
        );
    }

    const result = await pool.query(
        `
        UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = GREATEST(COALESCE($6, total_seats) - $9, 0),
        price = COALESCE($7, price),
        updated_at = NOW()
        WHERE id=$8 RETURNING *
    `,
        [
            title ?? null,
            description || null,
            category ?? null,
            date ?? null,
            location ?? null,
            total_seats ?? null,
            price ?? null,
            id,
            totalBookedSeats,
        ],
    );

    return result;
};

const deleteEventFromDB = async (id: number, userId: number) => {
    const selectedEvent = await pool.query(
        `SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'`,
        [id],
    );

    if (selectedEvent.rowCount !== 0) {
        throw new Error("Cannot delete event with confirmed bookings");
    }

    const eventInfo = await pool.query(`SELECT * FROM events WHERE id=$1`, [
        id,
    ]);

    if (eventInfo.rowCount === 0) {
        throw new Error("Event not found");
    }

    if (userId !== eventInfo.rows[0].organizer_id) {
        throw new Error("You are not authorized to delete it");
    }

    const targetEvent = await pool.query(
        `DELETE FROM events WHERE id=$1 AND organizer_id=$2`,
        [id, userId],
    );
    return targetEvent;
};

export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromBD,
    updateEventInDB,
    deleteEventFromDB,
};
