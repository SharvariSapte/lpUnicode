
import cron from "node-cron";
import Auction from "../models/Auction.js";
import { ConnectionClosedEvent } from "mongodb";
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
                console.log(auction.status)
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
                auction.status = "ENDED";
                await auction.save();
                logger.info("auction status changed to ended")
                io.to(`auction:${auction._id}`).emit(
                    "auctionStatusUpdated",
                    { status: "ENDED" }
                );
            }

        } catch (err) {
            console.error("Auction status job failed:", err);
        }
    });
}

