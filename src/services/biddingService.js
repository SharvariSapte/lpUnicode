import mongoose from "mongoose";
import Auction from "../models/Auction.js"
import bid from "../models/bid.js";
export default async function placeBid(auctionId,userId,bidAmount){
    if(!mongoose.isValidObjectId(auctionId)){
        throw new Error("Invalid auction id")
    }
    if(!mongoose.isValidObjectId(userId)){
        throw new Error("Invalid user id")
    }
    if (!Number.isFinite(bidAmount) || bidAmount <= 0) {
        throw new Error("Invalid bid amount");
    }
    let updatedAuction;
    const session = await mongoose.startSession();

    try{
    await session.withTransaction(async ()=>{
    const now = new Date();
    updatedAuction = await Auction.findOneAndUpdate(
        {_id : auctionId,
         sellerId: {$ne:userId},
         startTime : {$lte : now},
         endTime : {$gt : now},
         status : 'ACTIVE',
         $or: [
            {currentHighestBid: null, starting_price : {$lte: bidAmount}},
            {currentHighestBid: {$lt : bidAmount}}
        ]
        },
        {$set: {
            currentHighestBid:bidAmount,
            highestBidder : userId
        }},
        {new:true, runValidators : true, session}
    );

if (!updatedAuction) {
    throw new Error("Bid rejected: auction unavailable or bid is too low");
}

//better but i didnt write this-
//if (!updatedAuction) {
//    const auction = await Auction.findById(auctionId).session(session);
//
//    if (!auction) {
//        throw new Error("Auction not found");
//    }
//    if (auction.sellerId.equals(userId)) {
//        throw new Error("Sellers cannot bid on their own auction");
//    }
//    throw new Error("Bid rejected: auction not active or bid too low");
//}

await bid.create(
    [{
    auctionId,
    userId,
    bidAmount
    }],
    {session}
);

});
return updatedAuction;
} finally{
    await session.endSession();
}
}

