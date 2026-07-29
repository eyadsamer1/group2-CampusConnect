const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const communitiesRoutes = require("./routes/communities.routes");
const postsRoutes = require("./routes/posts.routes");
const commentsRoutes = require("./routes/comments.routes");
const usersRoutes = require("./routes/users.routes");
const recommendationsRoutes = require("./routes/recommendations.routes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "success", data: { message: "CampusConnect API is running." } });
});

app.use("/api/auth", authRoutes);
app.use("/api/communities", communitiesRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/comments", commentsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/recommendations", recommendationsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
