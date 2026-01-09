const Redis = require("ioredis");
const { RateLimiterRedis } = require('rate-limiter-flexible'); 

const client = new Redis(process.env.REDIS_URL) ; 

const rateLimiter = new RateLimiterRedis({
    storeClient : client , 
    points : 10, 
    duration : 1 , 
    keyPrefix : 'middleware' // to differentiate with other middleware
})

const rateLimiterMiddleware = (req , res , next) => {
    rateLimiter.consume(req.ip).then(() => next()).catch(() =>
        res.status(429).json({
            success : false , 
            message : 'to many request (flexible limited)' 
        })
    )
} 

module.exports = {rateLimiterMiddleware  , client}; 