const {rateLimit} = require('express-rate-limit') ; 
const logger = require('./logger');


const limiter = rateLimit({
    windowMs : 7 * 60 * 60 * 1000 , 
    limit : 20 , 
    standardHeaders : true , 
    legacyHeaders : false, 

    handler : (req , res) => {
        logger.warn(`limit exceed with ip of : ${req.ip}`) ; 
        return res.status(429).json({
            message : 'too many request! try again after some time' ,
            success : false 
        })
    },
})

module.exports = limiter ; 