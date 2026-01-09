const {rateLimit} = require('express-rate-limit') ; 
const {RedisStore } = require('rate-limit-redis') ; 
const logger = require('./logger')
const RedisClient  = require('ioredis') ; 

const client = new RedisClient(process.env.REDIS_URL) ; 
const limiter = rateLimit({
    windowMs : 7 * 60 * 1000 , 
    limit : 20 , 
    standardHeaders : true , 
    legacyHeaders : false , 
    handler : (req , res) => {
        logger('error' , 'limit exceeded by end use by IP: ' , req.ip)
        res.status(429).json({
            message : 'to many request' , 
            success : false ,
        })
    } , 
    store: new RedisStore({
    sendCommand: (...args) => client.call(...args),
    })

})

module.exports = limiter ; 