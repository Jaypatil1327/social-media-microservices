    const {rateLimit}  = require("express-rate-limit");
    const {RedisStore} = require('rate-limit-redis')
    const logger = require("../utils/logger");
    const { client } = require("./redis-rate-limiter");

    const limiter = rateLimit({
        windowMs :  7 * 60 * 60 * 1000 , 
        limit : 100 , 
        standardHeaders : true , 
        legacyHeaders : false  , 
        handler : (req , res) => {
            logger.warn('limit exceeded')
            return res.status(429).json({
                success : false , 
                message : 'limit exceeded try again later!',
            })
        } , 
        store : new RedisStore({
            sendCommand : (command , ...args) => client.call(command , args) 
        })
    })

    module.exports = limiter