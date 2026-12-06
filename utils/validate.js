const mongoose = require("mongoose");

const isEmailValid = (email) => {
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return typeof email === "string" && regex.test(email.trim());
};

const isNameValid = (name) => {
  return typeof name === "string";
};

const isPasswordValid = (password) => {
  return typeof password === "string" && password.length >= 8;
};

const isRoleValid = (role) => {
  const allowedRoles = ["attendee", "organiser"];
  return allowedRoles.includes(role) && typeof role === "string";
};

const isTitleValid = (title) => {
  return title && typeof title === "string" && title.trim().length >= 1;
};
const isDescriptionValid = (description) => {
  return (
    description &&
    typeof description === "string" &&
    description.trim().length >= 1
  );
};

const isEventIdValid = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

const isDateValid = (value) => {
  if (typeof value !== "string") return false;
  return !Number.isNaN(new Date(value).getTime());
};

module.exports = {
  isEmailValid,
  isNameValid,
  isPasswordValid,
  isRoleValid,
  isTitleValid,
  isDescriptionValid,
  isDateValid,
  isEventIdValid,
};
