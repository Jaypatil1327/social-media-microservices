const mongoose = require('mongoose') ; 

const refreshTokenSchema = mongoose.Schema({
    token : {
        type : String , 
        required : true , 
        unique : true , 
    } , 
    user : {
        type : mongoose.Schema.Types.ObjectId , 
        ref : 'User' , 
        required : true
    } , 
    expiresAt : {
        type : Date , 
        required : true 
    }
} , {timestamps : true}) ; 

const refreshToken = mongoose.model('refreshToken' , refreshTokenSchema) ; 

module.exports = refreshToken ; 