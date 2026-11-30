import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";

const router = Router();

const USER_ROLE = {
    attendee: "attendee",
    organizer: "organizer",
} as const;

router.post("/", auth(USER_ROLE.organizer), eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

export const eventRouter = router;
