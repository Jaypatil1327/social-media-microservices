// registration , login , refresh-token 


const {userSchema , loginSchema} = require("../config/zodSchema");
const refreshToken = require("../models/refresh-token");
const User = require("../models/user-model");
const generateToken = require("../utils/generate-token");
const logger = require("../utils/logger");

const registration = async (req , res , next) => {
    try {
        logger.info('registration process started') ; 
        const input = req.body ;

        if(!req.body) {
            logger.warn('user details invalid! or undefined') ; 
            throw new Error('User details missing') ; 
        }
        const parseData = await userSchema.safeParseAsync(input) ;
        if(!parseData.success) {
            logger.warn('validation unsuccessful'  , parseData.error.message) ; 
            throw new Error('validation error')
        }  

        const newlyCreatedUser = new User(parseData.data) ; 
        await newlyCreatedUser.save() ; 

        logger.warn('registration completed' , newlyCreatedUser._id) ; 

        const tokens= await generateToken(newlyCreatedUser) ; 
        if(!tokens.accessToken || !tokens.refresh_Token) {
            logger.warn('failed to get token') ; 
            throw new Error('failed to get tokens') ; 
        }

        logger.warn('got token successfully') ; 
        return res.status(201).json({
            access_token : tokens.accessToken ,
            refresh_token : tokens.refresh_Token ,  
            message : 'user added successfully' , 
            success : true , 
        }) 
    } catch (error) {
        error.statusCode = 404 ; 
        next(error)
    }
}

const login = async (req , res , next) => {
    try {
        logger.warn('login process started') ; 
        const input = req.body ; 

        if(!input) { 
            throw new Error("input fields are mandatory please enter username/email")
        }

        const parseData = await loginSchema.safeParseAsync(input) ; 
        if(!parseData.success) {
            throw new Error(parseData.error.message) ; 
        } 
        logger.warn('data parsed successfully')

        const {email , password , username}  = parseData.data ; 
        if(!username && !email) throw new Error('at least one email/username is mandatory') ; 

        const existedUser = await User.findOne({
            $or : [
                {email : email} , 
                {username : username}
            ]
        }) ; 

        if(!existedUser) throw new Error('user does not exits! try login first') ; 
        const checkPassword = await existedUser.validatePassword(password) ; 

        if(!checkPassword) throw new Error('incorrect password! please enter valid password') ; 

        const tokens = await generateToken(existedUser) ; 
        console.log(tokens);
        logger.info('user login successful') ; 
        return res.status(200).json({
            access_token : tokens.accessToken ,
            refresh_token : tokens.refresh_Token ,  
            message : 'logged in successfully' , 
            success : true , 
        })

    } catch (error) {
        error.statusCode = 404 ; 
        next(error)
    }
}

const refresh = async (req , res) => {
    try{
        logger.warn('started process of refresh token')
        const {token} = req.body ; 
        const findToken = await refreshToken.findOne({
            token : token ,
            expiresAt : {
                $gt : new Date() ,
            } 
        })

        if(!findToken) throw new Error('invalid token! enter correct token') ; 
        const findUser = await User.findById(findToken.user) ; 

        if(!findUser) throw new Error('user does not exists') ; 
        await findToken.deleteOne(findToken._id) ; 

        const tokens = await generateToken(findUser) ; 
        logger.warn('tokens generated successfully') 

        return res.status(200).json({
            message : 'successfully generated new access token' , 
            access_token : tokens.accessToken , 
            refresh_Token : tokens.refresh_Token
        })
    } catch(e) {
        logger.error(e.message)
        e.statusCode = 404 ; 
        next(e)
    }
}

const logout = async (req , res , next) => {
    try {
        logger.info('logout process initiated') ; 
        const {token} = req.body ; 
        const deleteToken = await refreshToken.findOneAndDelete({token : token}) ; 
        if(!deleteToken) throw new Error('invalid token or missing token') ; 
        logger.warn('token found and deleted successfully') ; 
        res.status(200).json({
            message : 'user logged out successfully' , 
            success : false ,
        })
    } catch (error) {
        error.statusCode = 404 ; 
        next(error) ;
    }
}

module.exports = {registration , login , refresh , logout }