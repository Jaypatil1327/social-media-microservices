const express = require('express') 
require('dotenv').config() ; 
const connect_to_db = require('./config/database') ; 
const logger = require('./utils/logger');
const cors = require('cors')
const helmet = require('helmet');
const Redis = require('ioredis')
const {rateLimiterMiddleware} = require('./middleware/redis-rate-limiter');
const limiter = require('./middleware/express-rate-limiter');
const userRouter = require('./routes/userRouter');
const errorHandler = require('./middleware/error-handler');




const app = express() ; 
const port = parseInt(process.env.PORT) || 3001 ; 
const client = new Redis(process.env.REDIS_URL) ; 


connect_to_db() ; 

// middleware :
app.use(express.json()) ; 
app.use(cors())
app.use(helmet())

app.use((req , res , next) => {
    logger.info(`received method : ${req.method} to url : ${req.url}`) ; 
    logger.info(`received body contains ${req.body}`) ; 
    next() ; 
})

// for protection over brute force and Dos
app.use(rateLimiterMiddleware) ; 

app.listen(port , () => {
    console.log('server is running on port ' , port);
    logger.info('server started') ; 
}) ; 


app.use('/api/auth' , limiter) ; 

// routers : 
app.use('/api/auth' , userRouter) ; 
app.use(errorHandler) ; 


process.on('unhandledRejection' , (reason , promise) => {
    logger.error(`Unhandled rejections : ${promise} , reason : ${reason}`)
})


