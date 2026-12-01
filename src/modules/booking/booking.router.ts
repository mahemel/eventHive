import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";
import USER_ROLE from "../../utils/userCategory";

const router = Router();

router.post(
    "/",
    auth(USER_ROLE.attendee, USER_ROLE.organizer),
    bookingController.bookEvent,
);

export const bookingRouter = router;
