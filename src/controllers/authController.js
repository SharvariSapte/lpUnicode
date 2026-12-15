import User from "../models/User.js";
import { generateTokens } from "../utils/jwt.js";
import { verifyRefreshToken } from "../utils/jwt.js";
import { sendLoginMail, sendRegiMail } from "../services/emailService.js";
export async function register(req, res) {
try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
    return res.status(400).json({
    status: "failed",
    message: "All fields are required"
    })
    }
    const existing = await User.findOne({email: email})
    if (existing) {
    return res.status(409).json({
        status: "failed",
        message: "User already exists"
        })
    }
    const user = new User({name,email,password})
    await user.save();
     const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    }
     try {
      await sendRegiMail(user);
    } catch (err) {
      console.error("Registration email error:", err.message);
    }
    return res.status(201).json({
    status: "success",
    message: "User registered",
    user: safeUser,
        ...generateTokens(user)
    })
} catch (err) {
    console.error("Registration error:", err);
    if (err.name === "ValidationError") {
        return res.status(400).json({
            status: "failed",
            message: err.message
        })
    }
    return res.status(500).json({
        status: "failed",
        message: "registration failed"
    });
}
}
export async function login(req, res) {
try {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({
      status: "failed",
      message: "Email and password are required"
        })
    }
const user = await User.findOne({
        email: email})
    if (!user) {
        return res.status(401).json({
            status: "failed",
            message: "Invalid email or password"
        })
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        return res.status(401).json({
        status: "failed",
        message: "Invalid email or password"
    })
}
const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    }
try {
      await sendLoginMail(user);
    } catch (err) {
      console.error("Login email error:", err.message);
    }
return res.status(200).json({
    status: "success",
    message: "Login successful",
    user: safeUser,
    ...generateTokens(user),
})
} catch (err) {
return res.status(500).json({
  status: "failed",
  message: "Login failed. Try again."
})
}
}

export async function refresh (req, res){
  const { refreshToken } = req.body;
  if (!refreshToken) throw new Error('Refresh token is required')

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken)
  } catch (err) {
    return res.status(401).json({
      status: "failed",
      message: "Invalid or expired token",
    })
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new Error('User no longer exists')

  res.status(200).json({
    success: true,
    ...generateTokens(user),
  });
}

