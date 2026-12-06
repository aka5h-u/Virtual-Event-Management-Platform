const bcrypt = require("bcrypt");
const User = require("../models/user.model");
var jwt = require("jsonwebtoken");
const {
  isEmailValid,
  isNameValid,
  isPasswordValid,
  isRoleValid,
} = require("../utils/validate");
const saltRounds = 10;

const registerController = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Missing parameters" });
    }
    if (!isEmailValid(email)) {
      return res.status(400).json({ message: "Email is not valid" });
    }
    if (!isNameValid(name)) {
      return res.status(400).json({ message: "Name is not valid" });
    }
    if (!isPasswordValid(password)) {
      return res.status(400).json({ message: "Password is not valid" });
    }

    if (!isRoleValid(role)) {
      return res.status(400).json({ message: "Role is not valid" });
    }
    const hash = await bcrypt.hash(password, saltRounds);
    const newUser = await User.create({
      name: name,
      email: email,
      password: hash,
      role: role,
    });
    res.status(201).json({
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "Email id is already registered" });
    }
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const loginController = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!password || !email) {
      return res
        .status(400)
        .json({ message: "Input fields are missing/incorrect" });
    }
    if (!isEmailValid(email)) {
      return res
        .status(400)
        .json({ message: "Input fields are missing/incorrect" });
    }
    if (!isPasswordValid(password)) {
      return res
        .status(400)
        .json({ message: "Input fields are missing/incorrect" });
    }
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = await jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" },
    );
    res.json({ message: "User logged in successfully", token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { registerController, loginController };
