const { Router } = require("express");
const { createPost, getAllPost, getPost, deletePost } = require("../controller/post-controllers");

const postRouter = Router() ; 

postRouter.post('/create-post' , createPost) ; 
postRouter.get('/posts' , getAllPost) ; 
postRouter.get('/post/:post' , getPost) ; 
postRouter.delete('/delete/:id' , deletePost)



module.exports = {postRouter} ; 