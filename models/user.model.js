// const users = [];

// const findUserByEmail = (email) => {
//   const found = users.find((user) => user.email === email);
//   return found;
// };

// const createUser = (name, email, passwordHash, role) => {
//   const id = crypto.randomUUID();
//   if (!role) {
//     role = "attendee";
//   }

//   const newUser = {
//     email: email,
//     passwordHash: passwordHash,
//     name: name,
//     id: id,
//     role: role,
//     createdAt: Date.now(),
//   };

//   users.push(newUser);

//   return newUser;
// };
// // const nwUser = createUser("ak@test.com", "123456", "Akash");
// // const nwUser2 = createUser("ak@test.com", "123456", "Darshan");

// // // console.log(nwUser, users);

// module.exports = { createUser, findUserByEmail };

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["attendee", "organiser"],
    required: true,
  },
});

const User = mongoose.model("User", userSchema);
module.exports = User;
