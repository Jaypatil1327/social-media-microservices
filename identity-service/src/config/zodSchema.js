    const {z, email} = require('zod') ;

    const userSchema = z.object({
        username : z.string().trim().toLowerCase() , 
        email : z.email().trim().toLowerCase() , 
        password : z.string().min(7)
    })

    const loginSchema = z.object({
        username : z.string().trim().optional() , 
        email : z.email().trim().toLowerCase().optional() , 
        password : z.string().min(6) 
    })

    module.exports = {userSchema , loginSchema} ;   