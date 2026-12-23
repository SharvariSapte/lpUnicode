
import cron from "node-cron";
import Auction from "../models/Auction.js";
import logger from "../utils/logger.js";

//is suitable for single-server setup.
// Later if...run multiple backend instances
// need a shared scheduler/locking mechanism to prevent duplicate jobs
export default function auctionStatusJob(io) {
    cron.schedule("* * * * * *", async () => {
        try {
            const now = new Date();
            const started = await Auction.find({
                status: "UPCOMING",
                startTime: { $lte: now }
            });

            for (const auction of started) {
                auction.status = "ACTIVE";
                await auction.save();
                io.to(`auction:${auction._id}`).emit(
                    "auctionStatusUpdated",
                    { status: "ACTIVE" }
                );
            }

            const ended = await Auction.find({
                status: "ACTIVE",
                endTime: { $lte: now }
            });

            for (const auction of ended) {
                const updatedAuction = await Auction.findOneAndUpdate(
                    {
                        _id: auction._id,
                        status: "ACTIVE",
                        endTime: { $lte: now }
                    },
                    {
                        $set: { status: "ENDED" }
                    },
                    { new: true }
                );
                if (!updatedAuction) continue;
                io.to(`auction:${auction._id}`).emit("auctionStatusUpdated", {
                    status: "ENDED"
                });
                io.to(`auction:${auction._id}`).emit("auctionEnded", {
                    auctionId: auction._id,
                    finalHighestBid: updatedAuction.currentHighestBid,
                    highestBidder: updatedAuction.highestBidder
                });
            }
        } catch (err) {
            logger.error("Auction status job failed:", err);
        }
    });
}

