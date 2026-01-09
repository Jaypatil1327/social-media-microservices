const { deleteImage } = require("./cloud-storage");
const logger = require("./logger");

async function EventHandler(payload) {
  await deleteImage(payload.mediaId);
  logger.warn("media deleted successfully");
}

module.exports = { EventHandler };
