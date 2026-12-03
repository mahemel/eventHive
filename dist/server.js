
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";

// src/utils/sendResponse.ts
var sendResponse = (res, response) => {
  const { statusCode, success, message, data, error } = response;
  return res.status(statusCode).json({
    success,
    message,
    ...data !== void 0 && { data },
    ...error !== void 0 && { error }
  });
};
var sendResponse_default = sendResponse;

// src/app.ts
import cookieParser from "cookie-parser";

// src/modules/auth/user.route.ts
import { Router } from "express";

// src/modules/auth/user.service.ts
import jwt from "jsonwebtoken";

// src/config/db.ts
import { Pool } from "pg";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  node_env: process.env.NODE_ENV,
  port: process.env.PORT,
  db_connection_string: process.env.DATABASE_URL,
  jwt_secret_key: process.env.JWT_SECRET_KEY
};
var env_default = config;

// src/config/db.ts
var pool = new Pool({
  connectionString: env_default.db_connection_string
});
var initDB = async () => {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255)  NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255)  NOT NULL,
            role VARCHAR(20) DEFAULT 'attendee',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            )
        `);
    await pool.query(`
            CREATE TABLE IF NOT EXISTS events(
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(100) NOT NULL,
            date TIMESTAMP NOT NULL,
            location TEXT NOT NULL,
            total_seats INTEGER NOT NULL CHECK (total_seats > 0),
            available_seats INTEGER NOT NULL CHECK (
                available_seats >=0 AND available_seats<= total_seats
            ),
            price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
            organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            )
            `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS bookings(
        id SERIAL PRIMARY KEY,
        event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        attendee_id INTEGER NOT NULL REFERENCES users(id),
        tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
        total_price NUMERIC(10,2) NOT NULL CHECK (total_price > 0),
        status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        )`);
    console.log("Database connected successfully!");
  } catch (error) {
    console.log(error);
  }
};

// src/modules/auth/user.service.ts
import bcrypt from "bcrypt";

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  errors;
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = "AppError";
    Error.captureStackTrace?.(this, this.constructor);
  }
};
var AppError_default = AppError;

// src/modules/auth/user.service.ts
var registerUserIntoDB = async (payload) => {
  const { name, email, password, role } = payload;
  const hashedPassword = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES
        ($1,$2,$3,COALESCE($4, 'attendee')) RETURNING *
        `,
    [name, email, hashedPassword, role]
  );
  return result;
};
var loginUserIntoApp = async (payload) => {
  const { email, password } = payload;
  const result = await pool.query(
    `SELECT id, name, email, password, role FROM users WHERE email=$1`,
    [email.trim().toLowerCase()]
  );
  if (result.rowCount === 0) {
    throw new AppError_default(400, "Validation Error", [
      {
        field: "email",
        message: "No account found with this email address"
      }
    ]);
  }
  const userData = result.rows[0];
  const matchPassword = await bcrypt.compare(password, userData.password);
  if (!matchPassword) {
    throw new AppError_default(400, "Validation Error", [
      {
        field: "password",
        message: "Password doesn't match"
      }
    ]);
  }
  const user = {
    id: userData.id,
    name: userData.name,
    email: userData.email,
    role: userData.role
  };
  const token = jwt.sign(user, env_default.jwt_secret_key, {
    expiresIn: "1d"
  });
  return { token, user };
};
var getSingleUser = async (id) => {
  const userInfo = await pool.query(
    `
        SELECT id,name,email FROM users WHERE id=$1
        `,
    [id]
  );
  return userInfo;
};
var userService = {
  registerUserIntoDB,
  loginUserIntoApp,
  getSingleUser
};

// src/modules/auth/user.controller.ts
var USER_ROLE = ["attendee", "organizer"];
var registerUser = async (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];
  if (!name || name.trim().length === 0) {
    errors.push({
      field: "name",
      message: "Name is required"
    });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({
      field: "email",
      message: "Please provide a valid email address"
    });
  }
  if (!password) {
    errors.push({
      field: "password",
      message: "Password is required"
    });
  }
  if (role !== void 0 && !USER_ROLE.includes(role)) {
    errors.push({
      field: "role",
      message: "Invalid role. Allowed roles are attendee and organizer."
    });
  }
  if (errors.length > 0) {
    throw new AppError_default(400, "Validation Error", errors);
  }
  try {
    const result = await userService.registerUserIntoDB({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role
    });
    delete result.rows[0].password;
    return sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result.rows[0]
    });
  } catch (error) {
    if (error.code === "23505") {
      return next(new AppError_default(409, "Email is already registered!"));
    }
    return next(error);
  }
};
var userLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const errors = [];
    if (!email) {
      errors.push({
        field: "email",
        message: "Email is required"
      });
    }
    if (!password) {
      errors.push({
        field: "password",
        message: "Password is required"
      });
    }
    if (errors.length > 0) {
      throw new AppError_default(400, "Validation Error", errors);
    }
    const result = await userService.loginUserIntoApp({ email, password });
    res.cookie("token", result.token, {
      secure: env_default.node_env === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/"
    });
    return sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    return next(error);
  }
};
var authController = {
  registerUser,
  userLogin
};

// src/modules/auth/user.route.ts
var router = Router();
router.post("/signup", authController.registerUser);
router.post("/login", authController.userLogin);
var userRouter = router;

// src/modules/event/event.router.ts
import { Router as Router2 } from "express";

// src/modules/event/event.service.ts
var createEventIntoDB = async (payload, organizer_id) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const errors = [];
  if (typeof title !== "string" || !title.trim()) {
    errors.push({
      field: "title",
      message: "Title is required"
    });
  }
  if (typeof description !== "string" || !description.trim()) {
    errors.push({
      field: "description",
      message: "Description is required"
    });
  }
  if (typeof category !== "string" || !category.trim()) {
    errors.push({
      field: "category",
      message: "Category is required"
    });
  }
  if (typeof date !== "string" || isNaN(Date.parse(date)) || new Date(date) <= /* @__PURE__ */ new Date()) {
    errors.push({
      field: "date",
      message: "Please provide a valid future date"
    });
  }
  if (typeof location !== "string" || !location.trim()) {
    errors.push({
      field: "location",
      message: "Location is required"
    });
  }
  if (!total_seats || total_seats <= 0) {
    errors.push({
      field: "total_seats",
      message: "Total seats must be a positive integer"
    });
  }
  if (typeof price !== "number" || price <= 0) {
    errors.push({
      field: "price",
      message: "Price must be a non-negative number"
    });
  }
  if (errors.length > 0) {
    throw new AppError_default(400, "Validation Error", errors);
  }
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
      organizer_id
    ]
  );
  return result;
};
var getAllEventsFromDB = async () => {
  const result = await pool.query(`
        SELECT * FROM events
        `);
  return result;
};
var getSingleEventFromBD = async (eid) => {
  const result = await pool.query(
    `
        SELECT * FROM events WHERE id=$1
        `,
    [eid]
  );
  if (result.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  const user_id = result.rows[0].organizer_id;
  const userInfo = await pool.query(
    `
        SELECT id,name,email FROM users WHERE id=$1
        `,
    [user_id]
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
    updated_at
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
      email: userInfo.rows[0].email
    },
    created_at,
    updated_at
  };
  return eventData;
};
var updateEventInDB = async (payload, id, userId) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const errors = [];
  if (title !== void 0 && (typeof title !== "string" || !title.trim())) {
    errors.push({
      field: "title",
      message: "Title cannot be blank"
    });
  }
  if (description !== void 0 && (typeof description !== "string" || !description.trim())) {
    errors.push({
      field: "description",
      message: "Description cannot be blank"
    });
  }
  if (category !== void 0 && (typeof category !== "string" || !category.trim())) {
    errors.push({
      field: "category",
      message: "Category cannot be blank"
    });
  }
  if (date !== void 0 && (typeof date !== "string" || isNaN(Date.parse(date)) || new Date(date) <= /* @__PURE__ */ new Date())) {
    errors.push({
      field: "date",
      message: "Please provide a valid future date"
    });
  }
  if (location !== void 0 && (typeof location !== "string" || !location.trim())) {
    errors.push({
      field: "location",
      message: "Location can not be blank"
    });
  }
  if (total_seats !== void 0 && (!total_seats || total_seats <= 0)) {
    errors.push({
      field: "total_seats",
      message: "Total seats must be a positive integer"
    });
  }
  if (price !== void 0 && (typeof price !== "number" || !Number.isFinite(price) || price <= 0)) {
    errors.push({
      field: "price",
      message: "Price must be a non-negative number"
    });
  }
  if (errors.length > 0) {
    throw new AppError_default(400, "Validation Error", errors);
  }
  const targetEvent = await pool.query(
    `
        SELECT * FROM events WHERE id=$1
        `,
    [id]
  );
  if (targetEvent.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  if (userId !== targetEvent.rows[0].organizer_id) {
    throw new AppError_default(
      403,
      "You are not the owner of this event to update."
    );
  }
  const bookedEvents = await pool.query(
    `
        SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'
        `,
    [id]
  );
  let totalBookedSeats = 0;
  if (bookedEvents.rowCount !== 0) {
    totalBookedSeats = bookedEvents.rows.reduce(
      (acc, booking) => acc + booking.tickets_booked,
      0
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
      totalBookedSeats
    ]
  );
  return result;
};
var deleteEventFromDB = async (id, userId) => {
  const selectedEvent = await pool.query(
    `SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'`,
    [id]
  );
  if (selectedEvent.rowCount !== 0) {
    throw new AppError_default(400, "Cannot delete event with confirmed bookings");
  }
  const eventInfo = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    id
  ]);
  if (eventInfo.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  if (userId !== eventInfo.rows[0].organizer_id) {
    throw new AppError_default(403, "You're not the owner of this event");
  }
  const targetEvent = await pool.query(
    `DELETE FROM events WHERE id=$1 AND organizer_id=$2`,
    [id, userId]
  );
  return targetEvent;
};
var eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromBD,
  updateEventInDB,
  deleteEventFromDB
};

// src/modules/event/event.controller.ts
var createEvent = async (req, res, next) => {
  const organizerId = req.user?.id;
  try {
    const result = await eventService.createEventIntoDB(
      req.body,
      organizerId
    );
    return sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Event Created Successfully!",
      data: result.rows[0]
    });
  } catch (error) {
    return next(error);
  }
};
var getAllEvents = async (req, res, next) => {
  try {
    const result = await eventService.getAllEventsFromDB();
    if (result.rowCount === 0) {
      return sendResponse_default(res, {
        statusCode: 404,
        success: false,
        message: "No events found"
      });
    }
    return sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result.rows
    });
  } catch (error) {
    return next(error);
  }
};
var getSingleEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const eid = Number(id);
    if (!Number.isInteger(eid) || eid <= 0) {
      return sendResponse_default(res, {
        statusCode: 400,
        success: false,
        message: "Invalid event ID!"
      });
    }
    const result = await eventService.getSingleEventFromBD(eid);
    return sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    return next(error);
  }
};
var updateEvent = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const eid = Number(id);
    const result = await eventService.updateEventInDB(
      req.body,
      eid,
      userId
    );
    return sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result.rows[0]
    });
  } catch (error) {
    return next(error);
  }
};
var deleteEvent = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const eid = Number(id);
    const result = await eventService.deleteEventFromDB(eid, userId);
    return sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    return next(error);
  }
};
var eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};

// src/middleware/auth.middleware.ts
import jwt2 from "jsonwebtoken";
var auth = (...roles) => {
  return async (req, res, next) => {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : authorization?.trim();
    if (!token) {
      return sendResponse_default(res, {
        statusCode: 401,
        success: false,
        message: "Authentication required!"
      });
    }
    let decoded;
    try {
      const verified = jwt2.verify(token, env_default.jwt_secret_key);
      if (typeof verified === "string" || typeof verified.id !== "number" || verified.id <= 0) {
        return sendResponse_default(res, {
          statusCode: 401,
          success: false,
          message: "Invalid token!"
        });
      }
      decoded = verified;
    } catch {
      return sendResponse_default(res, {
        statusCode: 401,
        success: false,
        message: "Invalid or expired token!"
      });
    }
    try {
      const user = await pool.query(`SELECT * FROM users WHERE id=$1`, [
        decoded.id
      ]);
      if (user.rowCount === 0) {
        return sendResponse_default(res, {
          statusCode: 401,
          success: false,
          message: "Invalid authentication!"
        });
      }
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return sendResponse_default(res, {
          statusCode: 403,
          success: false,
          message: "You are not authorized to perform this action!"
        });
      }
      req.user = {
        id: user.rows[0].id,
        role: user.rows[0].role
      };
      next();
    } catch (error) {
      return next(error);
    }
  };
};
var auth_middleware_default = auth;

// src/utils/userCategory.ts
var USER_ROLE2 = {
  attendee: "attendee",
  organizer: "organizer"
};
var userCategory_default = USER_ROLE2;

// src/modules/event/event.router.ts
var router2 = Router2();
router2.post("/", auth_middleware_default(userCategory_default.organizer), eventController.createEvent);
router2.get("/", eventController.getAllEvents);
router2.get("/:id", eventController.getSingleEvent);
router2.patch("/:id", auth_middleware_default(userCategory_default.organizer), eventController.updateEvent);
router2.delete("/:id", auth_middleware_default(userCategory_default.organizer), eventController.deleteEvent);
var eventRouter = router2;

// src/modules/booking/booking.router.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.service.ts
var bookEventInDB = async (payload, userId) => {
  const { event_id, tickets_booked } = payload;
  const errors = [];
  if (typeof event_id !== "number") {
    errors.push({
      field: "event_id",
      message: "Event id is required"
    });
  }
  if (typeof tickets_booked !== "number") {
    errors.push({
      field: "tickets_booked",
      message: "Number of ticket is required"
    });
  }
  if (errors.length > 0) {
    throw new AppError_default(400, "Validation Error", errors);
  }
  const eventInfo = await pool.query(
    `
        SELECT * FROM events WHERE id=$1`,
    [event_id]
  );
  if (eventInfo.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  if (tickets_booked < 1) {
    throw new AppError_default(400, "Invalid ticket amount");
  }
  const eventDetail = eventInfo.rows[0];
  const { organizer_id, date, available_seats, price } = eventDetail;
  if (userId === Number(organizer_id)) {
    throw new AppError_default(403, "Organizers cannot book their own events");
  }
  if (new Date(date) < /* @__PURE__ */ new Date()) {
    throw new AppError_default(400, "The event has already started");
  }
  if (tickets_booked > available_seats) {
    throw new AppError_default(400, "Insufficient seats");
  }
  const total_price = tickets_booked * price;
  const seatResult = await pool.query(
    `
        UPDATE events SET
        available_seats=available_seats - $1,
        updated_at= NOW() 
        WHERE id=$2`,
    [tickets_booked, event_id]
  );
  const bookingResult = await pool.query(
    `
        INSERT INTO bookings
        (event_id, attendee_id,tickets_booked,total_price,status)
        
        VALUES ($1, $2, $3, $4, 'confirmed') RETURNING *`,
    [event_id, userId, tickets_booked, total_price]
  );
  return bookingResult;
};
var getBookedEventsFromDB = async (userId) => {
  const result = await pool.query(
    `
        SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at, e.id as event_id, e.title, e.description,e.date, e.location FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.attendee_id=$1 ORDER BY b.created_at ASC`,
    [userId]
  );
  if (result.rowCount === 0) {
    throw new AppError_default(404, "No bookings found for this user");
  }
  const data = result.rows.map((row) => {
    return {
      id: row.id,
      event: {
        id: row.event_id,
        title: row.title,
        description: row.description,
        date: row.date,
        location: row.location
      },
      tickets_booked: row.tickets_booked,
      total_price: row.total_price,
      status: row.status,
      created_at: row.created_at
    };
  });
  return data;
};
var cancelBookingInDB = async (bookingId, userId) => {
  const bookingResult = await pool.query(
    `
        SELECT * FROM bookings WHERE id=$1`,
    [bookingId]
  );
  if (bookingResult.rowCount === 0) {
    throw new AppError_default(404, "Booking not found");
  }
  if (bookingResult.rows[0].attendee_id !== userId) {
    throw new AppError_default(
      403,
      "You are not authorized to cancel this booking"
    );
  }
  const bookingDetail = bookingResult.rows[0];
  const { event_id, tickets_booked, status } = bookingDetail;
  if (status === "cancelled") {
    throw new AppError_default(409, "Booking is already cancelled");
  }
  const eventResult = await pool.query(
    `
        UPDATE bookings SET status='cancelled', updated_at=NOW() WHERE id=$1 RETURNING *`,
    [bookingId]
  );
  const seatResult = await pool.query(
    `
        UPDATE events SET available_seats=available_seats + $1, updated_at=NOW() WHERE id=$2`,
    [tickets_booked, event_id]
  );
  return eventResult;
};
var bookingService = {
  bookEventInDB,
  getBookedEventsFromDB,
  cancelBookingInDB
};

// src/modules/booking/booking.controller.ts
var bookEvent = async (req, res, next) => {
  try {
    const user = req.user?.id;
    const userId = Number(user);
    const result = await bookingService.bookEventInDB(req.body, userId);
    return sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0]
    });
  } catch (error) {
    return next(error);
  }
};
var getBookedEvents = async (req, res, next) => {
  try {
    const user = req.user?.id;
    const result = await bookingService.getBookedEventsFromDB(user);
    return sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    return next(error);
  }
};
var cancelBooking = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const bookingId = req.params.id;
    const bid = Number(bookingId);
    const result = await bookingService.cancelBookingInDB(bid, userId);
    return sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0]
    });
  } catch (error) {
    return next(error);
  }
};
var bookingController = {
  bookEvent,
  getBookedEvents,
  cancelBooking
};

// src/modules/booking/booking.router.ts
var router3 = Router3();
router3.post(
  "/",
  auth_middleware_default(userCategory_default.attendee, userCategory_default.organizer),
  bookingController.bookEvent
);
router3.get(
  "/",
  auth_middleware_default(userCategory_default.attendee, userCategory_default.organizer),
  bookingController.getBookedEvents
);
router3.patch(
  "/:id/cancel",
  auth_middleware_default(userCategory_default.attendee, userCategory_default.organizer),
  bookingController.cancelBooking
);
var bookingRouter = router3;

// src/middleware/error.middleware.ts
var globalErrorHandler = (err, req, res, next) => {
  console.error(err.stack);
  if (err instanceof AppError_default) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...err.errors && { errors: err.errors }
    });
  }
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
};
var error_middleware_default = globalErrorHandler;

// src/app.ts
var app = express();
app.use(express.json());
app.use(cookieParser());
app.get("/", (req, res) => {
  return sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "Welcome to EventHive Server!"
  });
});
app.use("/api/v1/auth", userRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use(error_middleware_default);
var app_default = app;

// src/server.ts
var port = env_default.port;
var main = () => {
  try {
    initDB();
    app_default.listen(port, () => {
      console.log(`The EventHive server is running on the port: ${port}`);
    });
  } catch (error) {
    console.error("Failed to connect server", error);
  }
};
main();
//# sourceMappingURL=server.js.map