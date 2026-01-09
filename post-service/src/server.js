const { authenticateUser } = require("./middleware/authMiddleware");
const { postRouter } = require("./routes/post-router");
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const logger = require("./utils/logger");
const cors = require("cors");
const helmet = require("helmet");
const Redis = require("ioredis");
const limiter = require("./utils/rate-limiter");
const { connectionMQ } = require("./utils/rabbitmq");

const client = new Redis(process.env.REDIS_URL);

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(authenticateUser);

// connect to mongoose
const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGOOSE_URL);
    logger.warn("connect to mongoose successfully");
  } catch (error) {
    logger.error(error.message);
  }
};
connectToDB();

// create server
const port = parseInt(process.env.PORT);
async function startServer() {
  try {
    await connectionMQ();
    app.listen(port, () => {
      logger.warn(`server started successfully at port : ${port}`);
    });
  } catch (error) {
    logger.error(error.message);
  }
}

startServer();

app.use("/service", limiter);
app.use(
  "/service",
  (req, res, next) => {
    req.redisClient = client;
    next();
  },
  postRouter
);

app.use((err, req, res, next) => {
  logger.error(err.message);
  res.status(500).json({
    message: "internal server error",
    success: false,
  });
});
