import express, { type Request, type Response } from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import morgan from 'morgan'
import helmet from 'helmet'
import { connectDB } from './config/db.js'
import userRoutes from './routes/user.routes.js'
import { clerkMiddleware } from '@clerk/express'

dotenv.config()

const app = express()

// connect to MongoDB
connectDB()

// Middleware
app.use(helmet())
app.use(morgan('dev'))
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
)
app.use(express.json())
app.use(clerkMiddleware())
// Routes
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Backend server is running!',
    success: true,
  })
})

// API routes
app.use("/api/users",userRoutes)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
