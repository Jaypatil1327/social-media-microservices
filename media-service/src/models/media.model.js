const mongoose = require("mongoose");

const mediaSchema = mongoose.Schema({
  publicId: {
    type: String,
    required: true,
    unique: true,
  },
  mimetype: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
    unique: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const Media = mongoose.model("Media", mediaSchema);

module.exports = Media;
