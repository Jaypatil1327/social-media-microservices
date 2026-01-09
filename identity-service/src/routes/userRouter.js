const { Router } = require("express");
const { registration, login, refresh, logout } = require("../controllers/user-controllers");


const userRouter = Router() ; 

userRouter.post('/register' , registration) ; 
userRouter.post('/login' , login) ; 
userRouter.post('/refresh' , refresh) ; 
userRouter.post('/logout' , logout) ; 


module.exports = userRouter ; 