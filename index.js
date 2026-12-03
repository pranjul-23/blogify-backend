require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const PORT = process.env.PORT || 8000;

const blogRouter = require("./routes/blog.routes");
const userRouter = require("./routes/user.routes");
const fileRouter = require("./routes/upload.routes");
const authRouter = require("./routes/auth.routes");
const { logReqRes } = require("./middlewares");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));
app.use(logReqRes("log.txt"));

// Routes

app.get("/", (req, res) => {
  res.json({
    message: "Blogify API is running",
  });
});
app.use("/api/auth", authRouter);
app.use("/api/blogs", blogRouter);
app.use("/api/user", userRouter);
app.use("/api/file", fileRouter);

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
  });
});

app.use(errorHandler);

app.listen(PORT, () => console.log(`Server Started at PORT: ${PORT}`));
