const mongoose = require('mongoose') ; 
const logger = require('../utils/logger');


const connect_to_db = async () => {
    try {
        logger.warn('connecting to database') ; 
        await mongoose.connect(process.env.MONGOOSE_URL) ; 
        console.log('connected to database successfully');
        logger.warn('connected to database') ; 
    } catch (error) {
        logger.error('failed to connect database' , error.message) 
    }
}

module.exports = connect_to_db