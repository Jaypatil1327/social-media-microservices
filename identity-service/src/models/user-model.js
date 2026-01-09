const mongoose = require("mongoose") ; 
const argon = require('argon2') ; 

const userSchema = mongoose.Schema({
    username : {
        type : String , 
        required : true , 
        unique : true ,
    } , 
    email : {
        type : String , 
        required : true , 
        unique : true ,
        lowercase : true , 
    } , 
    password : {
        type : String , 
        required : true ,
    } 
} , 
{timestamps : true})

// pre are the functions that run before saving the data into a schema 
userSchema.pre('save' , async function () {
    console.log(this.isModified(this.password));
    if(this.isModified(this.password) === false && !this.password ) return ; // if user has made changes in password 
    else this.password = await argon.hash(this.password) ; 
})


// adding methods in userSchema
userSchema.methods.validatePassword = async function (params) {
    const validPass = await argon.verify(this.password , params) ; 
    return validPass ; 
}

const User = mongoose.model('User' , userSchema) ; 
module.exports = User ; 