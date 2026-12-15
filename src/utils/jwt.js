import "dotenv/config"
import jwt from "jsonwebtoken"
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET

const generateTokens = (user) =>{
    try{
        const payload = {
            id: user._id, 
            role: user.role
        }
        const accessToken = jwt.sign(
            payload,
            JWT_ACCESS_SECRET,
            {expiresIn: "15m"}
        )

        const refreshToken = jwt.sign(
            payload,
            JWT_REFRESH_SECRET,
            {expiresIn : "7d"}
        )
        return {accessToken, refreshToken}
    } catch(err){
        console.log(err);
        throw err
    }
}

const verifyAccessToken = (token) => jwt.verify(token, JWT_ACCESS_SECRET)
const verifyRefreshToken = (token) => jwt.verify(token, JWT_REFRESH_SECRET)

export {generateTokens, verifyAccessToken, verifyRefreshToken}