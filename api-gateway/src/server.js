require("dotenv").config();
const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const limiter = require("./utils/rate-limiter");
const proxy = require("express-http-proxy");
const errorHandler = require("./middleware/error-handler");
const logger = require("./utils/logger");
const jwt = require("jsonwebtoken");
const app = express();
const port = parseInt(process.env.PORT);

// middlewares
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(limiter);

app.listen(port, async () => {
  logger.info("server started successfully");
  console.log(`server is running at port : ${port}`);
});

app.use(
  "/v1/id",
  proxy(process.env.IDENTITY_URL, {
    proxyErrorHandler: (err, res, next) => {
      logger.error("error by proxy server!");
      next(err);
    },
  })
);

app.use(
  "/v1/ser",
  proxy(process.env.SERVICE_URL, {
    proxyReqOptDecorator: function (proxyReqOpts, req) {
      try {
        const auth = req.headers.authorization;
        if (!auth) throw new Error("Missing Authorization header");

        const token = auth.split(" ")[1];
        if (!token) throw new Error("Invalid Authorization header");

        const { userid } = jwt.verify(token, process.env.JWT_SECRET);
        if (!userid) throw new Error("Invalid token");
        console.log(userid);
        proxyReqOpts.headers["user-id"] = userid; // forwarded to service
        return proxyReqOpts;
      } catch (err) {
        console.error("Auth failed:", err.message);
        throw err;
      }
    },
  })
);

app.use(
  "/v1/media",
  proxy(process.env.MEDIA_URL, {
    proxyReqOptDecorator: function (proxyReqOpts, srcReq) {
      try {
        const auth = srcReq.headers["authorization"];
        if (!auth) throw new Error("invalid token! it must be present");

        const token = auth.split(" ")[1];
        const { userid } = jwt.verify(token, process.env.JWT_SECRET);

        proxyReqOpts.headers["user-id"] = userid;
        return proxyReqOpts;
      } catch (error) {
        throw new Error(error);
      }
    },
  })
);

app.use("/v1/search", proxy(process.env.SEARCH_URL));
app.use(errorHandler);
