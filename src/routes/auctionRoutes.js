import express from "express"
import { protect, authorize } from "../middlewares/authMiddleware.js"
import deleteAuction, { createAuction, readAuctions, updateAuction } from "../controllers/auctionController.js"
import upload from "../middlewares/uploadMiddleware.js"
const router = express.Router()
router.get("/", protect, authorize("buyer", "seller", "admin"), readAuctions)
router.post("/", protect, authorize("seller", "admin"), upload.array("images", 5), createAuction)
router.patch("/:id", protect, authorize("seller", "admin"), upload.array("images", 5), updateAuction)
router.delete("/:id",protect,authorize("seller","admin"), deleteAuction)
export default router