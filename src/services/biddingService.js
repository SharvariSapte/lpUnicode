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
    let updatedAuction, newBid,before;
    const session = await mongoose.startSession();

    try{
    await session.withTransaction(async ()=>{  
    const now = new Date();
    before = await Auction.findOneAndUpdate(
        {_id : auctionId,
         seller: {$ne:userId},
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
        {returnDocument:"before", runValidators : true, session}
    );
        if (!before) {
            throw new Error("Bid rejected: auction unavailable or bid too low");
        }
updatedAuction = await Auction.findById(auctionId).session(session);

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

[newBid] = await bid.create([{
    auction: auctionId,
    bidder: userId,
    amount: bidAmount
    }],
    {session}
);

});
return { updatedAuction, newBid, previousBidder: before.highestBidder ?? null};
} finally{
    await session.endSession();
}
}

