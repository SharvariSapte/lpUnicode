import mongoose from "mongoose"

const auctionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type:String,
        maxlength : [400, "exceeds 400 characters"],
    },
    category: {
        type: String
    },
    starting_price: {
      type: Number,
      required: true,
      min: [0, "price cannot be negative"],
    },
    images: [
        {
        url: {type:String, required:true},
        public_id: {type:String, required:true}
        }
        //we store public id so that if someone deletes an img, we can tell cloudinary which exact img to delete
    ],
     startTime: {
    type: Date,
    required: true
    },

    endTime: {
    type: Date,
    required: true
    },
    status: {
      type: String,
      enum: ["UPCOMING", "ACTIVE", "ENDED"],
      default: "UPCOMING",
    },
    seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  currentHighestBid : {
    type: Number,
    default: null
  },
  highestBidder : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "User",
    default : null
  } //can use .populate("highestBidder") to retrive user details
},{timestamps: true})

auctionSchema.pre("validate", function () {
  if (this.endTime <= this.startTime) {
    this.invalidate(
      "endTime",
      "End time must be after start time"
    );
  }
});

export default mongoose.model("Auction", auctionSchema);