import User from "../models/User.js";

export async function getMe(req,res){
    const user = await User.findById(req.userId)
     if (!user) {
      return res.status(401).json({
        status: "failed",
        message: "User does not exists",
      })
    }
    res.status(200).json({ success: true, user })
}
