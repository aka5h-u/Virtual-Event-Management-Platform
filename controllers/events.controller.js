const {
  isTitleValid,
  isDescriptionValid,
  isDateValid,
  isEventIdValid,
} = require("../utils/validate");

const { sendRegisterationEmail } = require("../utils/mailer");
const eventModel = require("../models/events.model");

const createEvent = async (req, res) => {
  const { title, description, scheduledAt } = req.body;
  const user = req.user;
  if (!isTitleValid(title)) {
    return res.status(400).json({ message: "Invalid title" });
  }
  if (!isDescriptionValid(description)) {
    return res.status(400).json({ message: "Invalid description" });
  }
  if (!isDateValid(scheduledAt)) {
    return res.status(400).json({ message: "Invalid date" });
  }
  try {
    const event = await eventModel.create({
      title: title,
      description: description,
      scheduledAt: scheduledAt,
      organiser: user.id,
    });
    res.status(201).json({
      id: event._id,
      title: event.title,
      description: event.description,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const getAllEvents = async (req, res) => {
  try {
    const events = await eventModel
      .find({ scheduledAt: { $gte: Date.now() } })
      .select("-participants")
      .sort({ scheduledAt: 1, _id: 1 });

    res.json({ events });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const getEvent = async (req, res) => {
  const eventid = req.params.id;
  if (!isEventIdValid(eventid)) {
    return res.status(400).json({ message: "Invalid event " });
  }
  try {
    const event = await eventModel.findById(eventid).select("-participants");
    if (event === null) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const updateEvent = async (req, res) => {
  const eventid = req.params.id;
  const user = req.user;
  const { title, description, scheduledAt } = req.body;
  if (title !== undefined) {
    if (!isTitleValid(title)) {
      return res.status(400).json({ message: "Invalid title" });
    }
  }
  if (description !== undefined) {
    if (!isDescriptionValid(description)) {
      return res.status(400).json({ message: "Invalid description" });
    }
  }
  if (scheduledAt !== undefined) {
    if (!isDateValid(scheduledAt)) {
      return res.status(400).json({ message: "Invalid date" });
    }
  }

  if (!isEventIdValid(eventid)) {
    return res.status(400).json({ message: "Invalid event " });
  }
  try {
    const event = await eventModel.findById(eventid).select("-participants");
    if (event === null) {
      return res.status(404).json({ message: "Event not found" });
    }
    //check if the right owner is chaging the id
    // console.log(event.organiser.toString(), user.id);
    if (event.organiser?.toString() !== user.id) {
      return res
        .status(403)
        .json({ message: "Forbidden to change the resource" });
    }
    if (title !== undefined) event.title = title;
    if (description !== undefined) event.description = description;
    if (scheduledAt !== undefined) event.scheduledAt = scheduledAt;
    if (
      title === undefined &&
      description === undefined &&
      scheduledAt === undefined
    ) {
      return res.status(400).json({ message: "Nothing to update" });
    }
    await event.save();
    res.json({ message: "Event updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const deleteEvent = async (req, res) => {
  const eventid = req.params.id;
  const user = req.user;
  if (!isEventIdValid(eventid)) {
    return res.status(400).json({ message: "Invalid event " });
  }
  try {
    const event = await eventModel.findById(eventid).select("-participants");
    if (event === null) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.organiser?.toString() !== user.id) {
      return res
        .status(403)
        .json({ message: "Forbidden to change the resource" });
    }
    await event.deleteOne();

    return res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const registerEvent = async (req, res) => {
  const eventId = req.params.id;
  const user = req.user;
  if (!isEventIdValid(eventId)) {
    return res.status(400).json({ message: "Invalid event " });
  }
  try {
    const event = await eventModel.findById(eventId);

    if (event === null) {
      return res.status(404).json({ message: "Event not found" });
    }
    const scheduledTime = new Date(event.scheduledAt).getTime();

    if (Number.isNaN(scheduledTime)) {
      return res.status(400).json({ message: "Invalid scheduled time" });
    }

    if (Date.now() > scheduledTime) {
      return res.status(404).json({ message: "Event is expired" });
    }
    //if
    if (event.participants.toString().includes(user.id)) {
      return res.status(409).json({ message: "User already registered" });
    }
    event.participants.push(user.id);
    await event.save();
    res
      .status(201)
      .json({ title: event.title, id: event.id, date: event.scheduledAt });
    sendRegisterationEmail(user.email, event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getEvent,
  registerEvent,
};
