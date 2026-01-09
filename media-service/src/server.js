const cors = require("cors");
require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const Redis = require("ioredis");
const authMiddleware = require("./middleware/auth.middleware");
const logger = require("./utils/logger");
const { default: mongoose } = require("mongoose");
const mediaRouter = require("./routes/media.router");
const { connectionMQ, ListenEvent } = require("./utils/rabbit.mq");
const { EventHandler } = require("./utils/event.handler");
const app = express();
const port = parseInt(process.env.port);
logger.info("process started");

async function db() {
  try {
    await mongoose.connect(process.env.mongoose_url);
    logger.info("connected to db successfully");
  } catch (error) {
    logger.error(error.message);
  }
}

const client = new Redis(process.env.redis_url);
logger.warn("connected to redis successfully");

db();

app.use(cors());
app.use(helmet());
app.use(authMiddleware);

app.use("/features", mediaRouter);

async function startServer() {
  try {
    await connectionMQ();
    ListenEvent("post.media", "post.delete", EventHandler);
    app.listen(port, () => {
      logger.info(`server is connected : ${port}`);
    });
  } catch (error) {
    logger.error(error.message);
  }
}

startServer();
