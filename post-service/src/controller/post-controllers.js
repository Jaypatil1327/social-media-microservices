const Post = require("../models/postSchema");
const logger = require("../utils/logger");
const { publicEvent, searchEvent } = require("../utils/rabbitmq");

async function revalidateToken(client) {
  const keys = await client.keys("posts:*");
  for (const i in keys) {
    await client.del(i);
  }
}
const createPost = async (req, res) => {
  try {
    const { mediaId, caption } = req.body;
    const userid = req.user;

    if (!mediaId && !caption)
      throw new Error("post details are required! please enter post fields");

    const newlyCreatedPost = Post({
      user: userid,
      mediaId: mediaId,
      caption,
    });

    logger.info("posted added successfully");
    await newlyCreatedPost.save();

    console.log(newlyCreatedPost);

    await revalidateToken(req.redisClient);

    searchEvent("search.post", {
      public_id: newlyCreatedPost._id,
      user_id: userid,
      content:
        newlyCreatedPost.mediaId.length !== 0
          ? newlyCreatedPost.mediaId
          : newlyCreatedPost.caption,
    });

    res.status(201).json({
      success: true,
      id: newlyCreatedPost._id,
      message: "post uploaded successfully",
    });
  } catch (error) {
    logger.error(error.message);
    res.status(404).json({
      success: false,
      message: error.message + "while creating post",
    });
  }
};
const getPost = async (req, res) => {
  try {
    const post = req.params.post;
    console.log(post);
    if (!post) throw new Error("invalid parameter");

    const cache = await req.redisClient.get(`post:${post}`);
    if (cache) {
      return res.status(200).json({
        response: await JSON.parse(cache),
        success: true,
      });
    } else {
      const findPost = await Post.findById(post);
      if (!findPost) throw new Error("no post available or no account exists");

      await req.redisClient.set(`post:${post}`, JSON.stringify(findPost));
      await req.redisClient.expire(`post:${post}`, 300);

      return res.status(200).json({
        response: findPost,
        success: true,
      });
    }
  } catch (error) {
    logger.error(error.message);
    res.status(404).json({
      success: false,
      message: error.message + " while getting post",
    });
  }
};
const getAllPost = async (req, res) => {
  try {
    // default time is of 2 , count value is n cache :
    const page = req.query.page || 1;
    const limit = 4;
    const skip = (page - 1) * limit;
    const client = req.redisClient;

    const cache = await client.get(`posts:${page}`);
    if (cache) {
      const data = JSON.parse(cache);
      return res.status(200).json({
        posts: data,
        success: true,
      });
    } else {
      // set into cache
      const data = await Post.find({})
        .sort({ createdAt: -1 })

        .skip(skip);

      const cacheVal = JSON.stringify(data);

      await client.set(`posts:${page}`, cacheVal);
      await client.expire(`posts:${page}`, 60);
      return res.status(200).json({
        posts: data,
        success: true,
      });
    }
  } catch (error) {
    logger.error(error.message);
    res.status(404).json({
      success: false,
      message: error.message + "while getting all posts",
    });
  }
};
const updatePost = async (req, res) => {
  try {
  } catch (error) {
    logger.error(error.message);
    res.status(404).json({
      success: false,
      message: error.message + "while updating post",
    });
  }
};
const deletePost = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) throw new Error("please enter post id! to be deleted");

    const toBeDeleted = await Post.findByIdAndDelete(id, { user: req.user });
    if (!toBeDeleted) throw new Error("post already deleted or does not exist");

    await req.redisClient.del(`post:${id}`);
    await revalidateToken(req.redisClient);

    // publish event for media so that it can delete the mediaIds :

    try {
      await publicEvent("post.delete", {
        mediaId: toBeDeleted.mediaId,
        user: toBeDeleted._id,
      });
    } catch (err) {
      logger.error("Failed to publish media delete event", err);
    }

    return res.status(200).json({
      message: toBeDeleted,
      success: true,
    });
  } catch (error) {
    logger.error(error.message);
    res.status(404).json({
      success: false,
      message: error.message + " !while deleting post",
    });
  }
};

module.exports = { createPost, getAllPost, getPost, deletePost, updatePost };
