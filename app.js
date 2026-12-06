require("dotenv").config();
const express = require("express");
const usersRoute = require("./routes/users.route");
const eventsRoute = require("./routes/events.route");
const { connectToDB } = require("./utils/db");
const PORT = process.env.PORT;
const app = express();

app.use(express.json());

app.use("/", usersRoute);
app.get("/health", (req, res) => {
  res.json({ message: "Hello from VEM app" });
});
app.use("/events", eventsRoute);

connectToDB()
  .then(() => {
    app.listen(PORT, (err) => {
      if (err) {
        console.error("Failed to start server", err);
        return;
      }
      console.log(`Server listening on PORT: ${PORT}`);
    });
  })
  .catch((error) => {
    console.error(error);

    process.exit(1);
  });
