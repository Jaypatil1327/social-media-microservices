const jwt = require('jsonwebtoken') ;
const crypt = require('crypto'); 
const refreshToken = require('../models/refresh-token');
const generateToken = async (user) => {

    console.log(user);
    const accessToken = jwt.sign({
        username : user.username ,
        userid : user._id ,  
    } , process.env.JWT_SECRET , {
        expiresIn : '60m'
    })

    const refresh_Token = crypt.randomBytes(16).toString('hex') ; 
    const expiresAt = new Date() ; 
    expiresAt.setDate(expiresAt.getDate() + 7) ; // 7 days 

    await refreshToken.create({
        token : refresh_Token , 
        user : user._id , 
        expiresAt
    })

    return {accessToken , refresh_Token} ; 
}

module.exports = generateToken