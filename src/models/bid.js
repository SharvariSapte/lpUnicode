import mongoose from "mongoose"

const bid = new mongoose.Schema({
    auction : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auction",
        required : true
    },
    bidder : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required:true
    },
    amount : {
        type: Number,
        min: [0,'price cannot be negative'],
        required:true
    },
    createdAt:{
        type: Date,
        required: true
    }

})