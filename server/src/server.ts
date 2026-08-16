import express, { type Request, type Response } from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import mongoose from 'mongoose'
import morgan from 'morgan'
import helmet from 'helmet'
dotenv.config()

const app = express()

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

mongoose
  .connect(process.env.MONGODB_URI as string)
  .then((d) => console.log(`MongoDB connected `))
  .catch((err: string) => console.log(`Mongo connection error ${err}`))

// Routes
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Backend server is running!',
    success: true,
  })
})

app.post('/api/echo', (req: Request, res: Response) => {
  const receivedData = req.body

  res.json({
    success: true,
    message: 'Data received successfully!',
    youSent: receivedData,
    receivedAt: new Date().toISOString(),
  })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
