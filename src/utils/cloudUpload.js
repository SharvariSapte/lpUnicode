import { Readable } from "node:stream";
import cloudinary from "../../config/cloudinary.js";

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => { //upload_stream uses a callback
  //so wrapped it in a promise to use aync await later...like await uploadToCloudinary(file.buffer)
    const stream = cloudinary.uploader.upload_stream(   //creates an upload stream to cloudinary
      {
        folder: "auction_imgs",
        resource_type: "image",
      },
      (err,res)=>{
        if (err){
          return reject(err)
        }
        resolve({
          url: res.secure_url,
          public_id: res.public_id,
        })//so this will return this thing on promise resolved
      }
    )
    Readable.from(fileBuffer).pipe(stream);  //this umm..converts file buffer into readable stresm...then to cloudinary
  });
};
//after the upload completes cloudinary returns info like secure_url(https url of img) and public_id(unique idetify)
export default uploadToCloudinary;