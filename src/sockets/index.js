import { ConnectionClosedEvent } from "mongodb";
import socketAuth from "../middlewares/socketAuth.js";
import auctionSocket from "./auctionSocket.js";
import logger from "../utils/logger.js";
const registerSocketHandlers = (io) =>{
    io.use(socketAuth); //midleware to authenticate the user
    try{
    io.on("connection",(socket)=>{
        socket.join(socket.user.id)
        logger.info(`user id: ${socket.user.id} connected`);
        logger.info(socket.handshake.query);
        //stored the user id from decoded in socketauth middleware
        auctionSocket(io,socket)//register the umm auction events
        socket.on("disconnect", ()=>{
            console.log(`user id: ${socket.user.id} disconnected`);
        })
    })
}catch(err){
    console.log(err)
}
}

export default registerSocketHandlers;
//now we can call this in the main server.js
//all auction events will be inside of auctionSocket.js
