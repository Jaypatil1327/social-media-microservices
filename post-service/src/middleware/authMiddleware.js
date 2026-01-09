const logger = require("../utils/logger");

const authenticateUser = async (req , res , next) => {
    try { 
        const user = req.headers['user-id'] ;
        if(!user) throw new Error('invalid request! attempt to access private resource') ; 
        logger.warn('user is authenticated successfully')
        req.user = user  ; 
        next() ; 
    } catch (error) {   
        logger.error(error.message) ; 
        return res.status(400).json({
            success : false , 
            message : error.message
        })
        
    }
}

module.exports = {authenticateUser}