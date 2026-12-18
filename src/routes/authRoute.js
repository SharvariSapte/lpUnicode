import express from "express"
import {register,login,refresh} from "../controllers/authController.js";
import loginRateLimiter from "../middlewares/loginLimiter.js";

const router = express.Router();
router.post("/register", register);
router.post("/login", loginRateLimiter, login);
router.post('/refresh', refresh);

export default router;