import bid from "../models/bid.js";
import Auction from "../models/Auction.js";
import mongoose from "mongoose";
import User from "../models/User.js";
export default async function placeBid(auctionId, userId, bidAmount){
    if(!mongoose.isValidObjectId(auctionId)){
        throw new Error("Invalid auction id")
    }
    if(!mongoose.isValidObjectId(userId)){
        throw new Error("Invalid user id")
    }
    const auction = await Auction.findById(auctionId);
    const user = await User.findById(userId);
    if(!auction){
        throw new Error("Auction not found")
    }
    if(!user){
        throw new Error("User not found")
    }
    const now = new Date();
      let newStatus
      if (now < auction.startTime) {
        newStatus = "UPCOMING";
      } else if (now >= auction.endTime) {
        newStatus = "ENDED"
      } else {
        newStatus = "ACTIVE"
      }
      if (auction.status !== newStatus) {
        auction.status = newStatus;
        await auction.save();
      }
    
    if(auction.status=='UPCOMING'){
        throw new Error("The auction hasn't started. You cannot place your bids yet")
    }
    if(auction.status=='ENDED'){
        throw new Error("The auction has Ended")
    }

    if(bidAmount<0){
        throw new Error("Bid amount cannot be negative")
    }
    if(auction.currentHighestBid===null){
        if(bidAmount>auction.starting_price){
            auction.currentHighestBid = bidAmount;
            await auction.save();
        }
        else{
            throw new Error("Bid amount is lower than starting price of the auction")
        }
    }
    else if(bidAmount>auction.currentHighestBid){
        auction.currentHighestBid = bidAmount;
        await auction.save();
    }else{
        throw new Error("Bid amount is lower than the current highest bid")
    }
    const newBid = new bid({
    auction: auctionId,
    bidder: userId,
    amount: bidAmount
    });
    await newBid.save();
    return {auction,newBid}
}