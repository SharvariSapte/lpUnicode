import 'dotenv/config'
import app from "./src/app.js"
import connectDB from "./config/db.js";
import logger from './src/utils/logger.js';
import registerSocketHandlers from './src/sockets/index.js';
import {createServer} from 'node:http'
import {Server} from "socket.io"
import auctionStatusJob from './src/jobs/auctionStatusJob.js';
const server = createServer(app);
const io = new Server(server)
async function startServer() {
    try {
        await connectDB();
        auctionStatusJob(io);
        registerSocketHandlers(io);
        server.listen(3000, () => {
            console.log(`Server running`);
            logger.info(`Server running on port 3000`);
        });
    } catch (err) {
        console.error(err);
        throw err
    }
}
startServer()
