import express from "express"
import authRouter from "./routes/authRoute.js"
import protectedRouter from "./routes/protectedRoute.js"
import auctionRoutes from "./routes/auctionRoutes.js"
import morgan from "morgan"
const app = express()
app.use(express.json())
app.use(morgan("dev"))
app.use("/api/auth", authRouter)
app.use('/api/users', protectedRouter)
app.use("/api/auctions", auctionRoutes)
export default app

//morgan has different logging formats like dev tiny and combined