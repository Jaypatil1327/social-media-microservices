const logger = require("../utils/logger")

const errorHandler = (err , req , res , next) => {
    logger.error('error' , err.message) ; 
    res.status(err.statusCode || 500).json({
        message : err.message ,
        success : false , 
    })
}


module.exports = errorHandler ; 
