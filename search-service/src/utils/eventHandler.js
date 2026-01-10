const Search = require("../models/Search.model.js");

async function deleteEvent(payload) {
  console.log(payload, "payload");
}
async function addEvent(payload) {
  console.log(payload);
  const newlyCreatedSearch = await Search.create({
    postId: payload.public_id,
    userId: payload.user_id,
    content: payload.content,
    createdAt: Date.now(),
  });

  if (newlyCreatedSearch) console.log("post added to db successfully");
}

module.exports = { deleteEvent, addEvent };
