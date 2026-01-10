const Media = require("../models/media.model");
const { uploadImage } = require("../utils/cloud-storage");
const logger = require("../utils/logger");

const upload = async (req, res) => {
  try {
    if (!req.file) throw new Error("no file found");
    const { secure_url, public_id, resource_type } = await uploadImage(
      req.file.buffer
    );
    logger.warn("image uploaded successfully");
    const newlyCreatedPost = await Media.create({
      user: req.user,
      url: secure_url,
      mimetype: resource_type,
      publicId: public_id,
    });

    await addMedia("search.media", {
      user_id: newlyCreatedPost.user,
      public_id: newlyCreatedPost.publicId,
      caption: newlyCreatedPost.url,
    });

    res.status(201).json({
      message: newlyCreatedPost,
      success: true,
    });
  } catch (error) {
    console.error(error.message);
    res.status(400).json({
      message: error.message,
    });
  }
};

module.exports = upload;
