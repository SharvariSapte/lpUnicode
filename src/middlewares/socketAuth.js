import jwt from 'jsonwebtoken'
import { verifyAccessToken } from '../utils/jwt.js'

const socketAuth = (socket, next)=>{
    const token = socket.handshake.query.token;
    if(!token){
        return next(new Error("Unauthorized, no token provided"))
    }
    try{
        const decoded = verifyAccessToken(token)
        socket.user = decoded;
        next();
    }
    catch(err){
        next(new Error("Invalid or expired token"))
    }
}

export default socketAuth;