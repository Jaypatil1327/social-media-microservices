const { Router } = require("express");
const multer = require("multer");
const upload = require("../controller/media.controller");

const mediaRouter = Router();

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
}).single("file");

mediaRouter.post(
  "/upload",
  (req, res, next) => {
    uploadMiddleware(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({
          success: false,
          message: err.message,
          by: "multer",
        });
      }

      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message,
          by: "dev",
        });
      }
      next();
    });
  },
  upload
);

module.exports = mediaRouter;
