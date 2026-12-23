import mongoose from "mongoose"
import Auction from "../models/Auction.js";
import logger from "../utils/logger.js";
import { auctionBidLimiter, userBidLimiter } from "../services/rateLimit/bidLimiter.js";
import placeBid from "../services/biddingService.js";
const auctionSocket = (io,socket)=>{
    socket.on("joinAuction", async ({auctionId})=>{
      try{
        if (!mongoose.isValidObjectId(auctionId)) {
        return socket.emit("auctionError", "Invalid auction ID")
        }
        const auction = await Auction.findById(auctionId)
        if(!auction){
            return socket.emit("auctionError", "Auction not found")
        }
        const room = `auction:${auctionId}`
        
        await socket.join(room);

        socket.emit("auctionJoined", {
            status: auction.status,
            starting_price: auction.starting_price,
            currentHighestBid: auction.currentHighestBid,
            endTime: auction.endTime
        })
        logger.info({
        socketId: socket.id,
        userId: socket.user.id
    }, "User connected")
        socket.to(room).emit("userJoined", `user ${socket.user.id} has joined the room`);
    }catch(err){
        socket.emit("auctionError", err.message)
    }
    });

    socket.on("leaveAuction", async ({ auctionId }) => {
        try {
            if (!mongoose.isValidObjectId(auctionId)) {
                return socket.emit("auctionError", "Invalid auction ID")
            }
            const room = `auction:${auctionId}`;
            if (!socket.rooms.has(room)) return socket.emit("auctionError", "You are not in this room");
            await socket.leave(room);
            socket.to(room).emit("userLeft",`user ${socket.user.id} has left the room`);
        } catch (err) {
            socket.emit("auctionError", "Something went wrong");
        }
    });


    socket.on("placeBid",async({auctionId,bidAmount})=>{
        try{
        const room = `auction:${auctionId}`;
        if (!socket.rooms.has(room)) {
            return socket.emit("auctionError", "You haven't joined this auction");
        }
        if(!mongoose.isValidObjectId(auctionId)){
            return socket.emit("auctionError", "Invalid auction Id");
        }
        const userId = socket.user.id;
        const userLimit = userBidLimiter.consume(`${auctionId}:${userId}`,1)
        const auctionLimit = auctionBidLimiter.consume(auctionId,1)
        if(!userLimit.allowed){
            return socket.emit("auctionError", userLimit);
        }else if(!auctionLimit.allowed){
            return socket.emit("auctionError", auctionLimit);
        }
        //there is a slight problem here
        //suppose the auction limit is exceeded and not the user we still consume a token from user
        //atleast for my config it doest make much of a difference
        
        const {updatedAuction,newBid, previousBidder} = await placeBid(auctionId,userId,bidAmount);
        socket.emit("bidStatus", "Your bid was accepted")
        io.to(room).emit("newBid",{
            "auctionId" : auctionId,
            "bid": {
                "bidId" : newBid._id,
                "userId" : newBid.bidder,
                "amount" : newBid.amount,
                "createdAt" : newBid.createdAt,
            },
            "currentHighestBid" : updatedAuction.currentHighestBid 
        })
        if(previousBidder && newBid.bidder.toString()!==previousBidder.toString()){
        socket.to(previousBidder.toString()).emit("outbid", {
            "message": "Alert! Your bid has been outbid."
        })
        }
    }catch(err){
        socket.emit("auctionError", err.message)
    }
    })
}

export default auctionSocket

//Because a client can technically emit an event claiming
//any room name, you should use socket.rooms.has(room) 
//on the server to verify they actually belong to 
//that room before broadcasting their message

//avoid duplicate notifications
//const alreadyJoined = socket.rooms.has(room);
//await socket.join(room);
//if (!alreadyJoined) {
//    socket.to(room).emit("userJoined", {
//        userId: socket.user.id
//    });
//}