import { verifyAccessToken } from "../utils/jwt.js";
import User from "../models/User.js";
export const protect = async(req, res, next) =>{
    const header = req.headers.authorization;
    if (!header) {
    throw new Error("Unauthorized, no token provided");
    }
    const token = header.split(' ')[1]

    if(!token){
        throw new Error("Unauthorized, no token provided")
    }
    try{
        const decoded = verifyAccessToken(token)
        req.userId = decoded.id
        req.userRole = decoded.role
        next()
    } catch(err){
      return res.status(401).json({
      status: "failed",
      message: "Invalid or expired token",
    })
    }
}

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {  //includes is a js method...returns true if an array or a string contains a specific value
      return res.status(403).json({
        status: "failed",
        message: "You do not have permission to perform this action",
      })
    }
    next();
  }
}