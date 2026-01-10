const cloudinary = require("cloudinary");
const logger = require("./logger");
const Media = require("../models/media.model");

// setting up config :
cloudinary.v2.config({
  cloud_name: process.env.cloudinary_name,
  api_key: process.env.cloudinary_key,
  api_secret: process.env.cloudinary_secret,
});

async function uploadImage(buffer) {
  const upload = await new Promise((res, rej) => {
    cloudinary.v2.uploader
      .upload_stream(
        {
          resource_type: "auto",
        },
        (err, result) => {
          if (err) {
            logger.error("error while uploading the image");
            rej(err);
          } else {
            logger.warn("stream uploaded successfully");
            res(result);
          }
        }
      )
      .end(buffer);
  });

  logger.info(upload);
  return upload;
}

async function deleteImage(mediaId) {
  try {
    const { result } = await cloudinary.v2.uploader.destroy(mediaId);
    logger.info(result);
    if (result === "ok") logger.warn("image delete successfully");

    const deleteMedia = await Media.findAndDelete({ mediaId });
    if (deleteMedia) logger.warn("deleted from database successfully");
    throw new Error("image already deleted");
  } catch (error) {
    logger.error(error.message);
    return;
  }
}

module.exports = { uploadImage, deleteImage };
