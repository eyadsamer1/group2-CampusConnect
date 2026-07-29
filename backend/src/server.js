require("dotenv").config();

const app = require("./app");

const port = process.env.PORT || 4000;

if (!process.env.JWT_SECRET) {
  console.warn(
    "WARNING: JWT_SECRET is not set. Copy .env.example to .env and set a real secret before using this in anything but local testing."
  );
}

app.listen(port, () => {
  console.log(`CampusConnect API listening on port ${port}`);
});
