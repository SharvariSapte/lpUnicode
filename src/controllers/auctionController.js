import cloudinary from "../../config/cloudinary.js";
import Auction from "../models/Auction.js"
import uploadToCloudinary from "../utils/cloudUpload.js";
import logger from "../utils/logger.js";
export async function readAuctions(req,res) {
  try {
    const allAuctions = await Auction.find();
    const now = new Date();
    for (const auction of allAuctions) {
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
    }
    return res.status(200).json({
      status: "success",
      auctions: allAuctions,
    })

  } catch (err) {
    return res.status(500).json({
      status: "failed",
      message: err.message,
    })
  }
}

export async function createAuction(req,res){
   let uploadedImages = []
    //Promise.all is a JavaScript pattern used to execute multiple asynchronous 
    //operations concurrently and pause execution until they are all finished
        try{
        const{title, description, category, starting_price, startTime, endTime} = req.body

        if (!title || !category || starting_price == null || !startTime || !endTime) {
        return res.status(400).json({
        status: "failed",
        message: "Required fields are missing",
        })
        }
        uploadedImages = await Promise.all(
            (req.files || []).map(file =>
            uploadToCloudinary(file.buffer)
        ))
        const auction  = await Auction.create({     //create acts the same as new + save
            title, description, category, starting_price, startTime, endTime,
            seller : req.userId,  //had set req.userID to decoded.id in auth middleware 
            images: uploadedImages
          })
        return res.status(201).json({  //201 is the status code for created success
            status: "success",
            message: "Auction created successfully",
            auction,
        })
    } catch(err){
        await Promise.allSettled(
        uploadedImages.map(img =>
        cloudinary.uploader.destroy(img.public_id)
        ))//handles error if all promises are not settled
        return res.status(400).json({
        status: "failed",
        message: err.message,
      })
    }
} 


export async function updateAuction(req, res) {
  let uploadedImages = [];

  try {
    const auctionid = req.params.id;

    const allowedFields = ["title", "description", "category", "starting_price"];

    const updateData = {};
    for (const field of allowedFields) {
      const value = req.body[field];
      if (value !== undefined && value !== null && String(value).trim() !== ""){
        updateData[field] = req.body[field];
      }
    }

    const auction = await Auction.findById(auctionid);
    if (!auction) {
      return res.status(404).json({
        status: "failed",
        message: "Auction not found",
      });
    }

    if (
      auction.seller.toString() !== req.userId.toString() &&
      req.userRole !== "admin"
    ) {
      return res.status(403).json({
        status: "failed",
        message: "You are not authorized to update this auction",
      });
    }
    const newFiles = req.files || [];

    if (auction.images.length + newFiles.length > 5) {
      return res.status(400).json({
        status: "failed",
        message: "Maximum 5 images allowed per auction",
      });
    }

    // Upload new images to Cloudinary
    uploadedImages = await Promise.all(
      newFiles.map(file =>
        uploadToCloudinary(file.buffer)
      )
    );
    Object.assign(auction, updateData) //this is a short way to copy one object to other...and if no chages for a key then itll keep the existing one
    //the above is only for the text data that was taken in allowed fields
    auction.images.push(...uploadedImages) //and this will add to the existing images
    await auction.save();
//first did findbyid then updated the text fields and images int eh auction and then saved altogether
    return res.status(200).json({
      status: "success",
      message: "Auction updated successfully",
      updatedAuction: auction,
    })

  } catch (err) {
    await Promise.allSettled(
      uploadedImages.map(img =>     //itll delete newly uploaded images if update fails
        cloudinary.uploader.destroy(img.public_id)
      )
    )
    return res.status(500).json({
      status: "failed",
      message: err.message,
    })
  }
}


export default async function deleteAuction(req,res){
  try{
    const auctionid = req.params.id
    const auction = await Auction.findById(auctionid)
    if (!auction) {
      return res.status(404).json({
        status: "failed",
        message: "Auction not found",
      })
    } 
    if(auction.seller.toString()!== req.userId.toString() && req.userRole != "admin"){
      return res.status(403).json({
        status:"failed",
        message:"You are not authorized to perform this action"
      })
    }
    await Promise.all(
      auction.images.map(img =>
        cloudinary.uploader.destroy(img.public_id)
      )
    )
    await Auction.findByIdAndDelete(auctionid)
     return res.status(200).json({
      status: "success",
      message: "Auction deleted successfully",
    })
  } catch(err){
    return res.status(500).json({
      status: "failed",
      message:err.message,
    })
  }
}


//Yes, You can use a for...of loop with await
//let uploadedImages = [];
//for (const file of (req.files || [])) {
//    const result = await uploadToCloudinary(file.buffer);
//    uploadedImages.push(result);
//}
//Difference:
//- Promise.all → uploads all images concurrently (faster).
//- for...of → uploads one image at a time (sequentially).
//Both achieve the same result.