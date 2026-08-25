import mongoose from 'mongoose'

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || '')
    console.log(`Mongo DB connected ✅`)
  } catch (error) {
    console.error(`Mongo DB connection Error: ${error as Error}`)
    process.exit(1)
  }
}
