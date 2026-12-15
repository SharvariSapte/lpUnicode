import mongoose from "mongoose";
import 'dotenv/config'
import dns from "node:dns"
dns.setServers(["8.8.8.8", "1.1.1.1"])

const MONGODB_URI = process.env.MONGODB_URI;

export default async function connectDB(){
    try{
    await mongoose.connect(MONGODB_URI)
    console.log("db connected")
    } catch(err){
        console.log(err)
        throw err
    }
}
