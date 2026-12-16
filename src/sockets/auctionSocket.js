import mongoose from "mongoose"
import Auction from "../models/Auction.js";
import logger from "../utils/logger.js";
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
       socket.to(room).emit("userJoined", `user ${socket.user.id} has joined the room`)
    }catch(err){
        socket.emit("auctionError", "something went wrong")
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