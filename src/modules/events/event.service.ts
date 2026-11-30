import { pool } from "../../db";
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

export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromBD,
};
