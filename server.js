import 'dotenv/config'
import app from "./src/app.js"
import connectDB from "./config/db.js";
import logger from './src/utils/logger.js';
async function startServer() {
    try {
        await connectDB();
        app.listen(3000, () => {
            console.log(`Server running`);
            logger.info(`Server running on port 3000`);
        });
    } catch (err) {
        console.error(err);
        throw err
    }
}
startServer()
