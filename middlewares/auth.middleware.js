const jwt = require("jsonwebtoken");

const isUserAuthenticated = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthenticated user" });
  }
  const token = header.split(" ")[1];
  try {
    const user = await jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = user;
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
  next();
};

const isUserAuthorised = (...allowedRoles) => {
  return function (req, res, next) {
    const userRole = req.user.role;
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
};

module.exports = { isUserAuthenticated, isUserAuthorised };
