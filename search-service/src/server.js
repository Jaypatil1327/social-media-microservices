const { connectMQ, PublishEvent } = require("./utils/rabbit.mq");
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const searchController = require("./controller/searchcontroller");

const app = express();

app.use(cors());
app.use(helmet());
const port = parseInt(process.env.port);
async function StartServer() {
  try {
    await mongoose.connect(process.env.mongoose_url);
    await connectMQ();
    await PublishEvent("search.media", "search.post");
    await PublishEvent("search.delete", "post.delete");

    app.listen(port);
    console.log("server started successfully");
  } catch (error) {
    console.log(error.message);
  }
}
StartServer();

app.get("/", searchController);
