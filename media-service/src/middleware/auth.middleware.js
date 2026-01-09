const logger = require("../../../api-gateway/src/utils/logger");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers["user-id"];
    if (!authHeader) throw new Error("unauthorized user");
    logger.info(authHeader);
    req.user = authHeader;
    next();
  } catch (e) {
    logger.error(e.message);
    res.status(400).json({
      message: e.message,
      success: false,
    });
  }
};

module.exports = authMiddleware;
