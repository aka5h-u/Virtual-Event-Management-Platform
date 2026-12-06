const express = require("express");

const router = express.Router();
const {
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getEvent,
  registerEvent,
} = require("../controllers/events.controller");
const {
  isUserAuthenticated,
  isUserAuthorised,
} = require("../middlewares/auth.middleware");
router.get("/", isUserAuthenticated, getAllEvents);
router.get("/:id", isUserAuthenticated, getEvent);
router.post(
  "/",
  isUserAuthenticated,
  isUserAuthorised("organiser"),
  createEvent,
);
router.put(
  "/:id",
  isUserAuthenticated,
  isUserAuthorised("organiser"),
  updateEvent,
);
router.delete(
  "/:id",
  isUserAuthenticated,
  isUserAuthorised("organiser"),
  deleteEvent,
);

router.post("/:id/register", isUserAuthenticated, registerEvent);

module.exports = router;
