import mongoose, { Document, Schema } from 'mongoose'

export interface ICourse extends Document {
  userId: mongoose.Types.ObjectId
  title: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  topics: string[]
  isProcessed: boolean
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed'
  createdAt: Date
  updatedAt: Date
}

const CourseSchema = new Schema<ICourse>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    topics: [{ type: String, trim: true }],
    isProcessed: { type: Boolean, default: false },
    processingStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
  },
  { timestamps: true }
)

export const Course = mongoose.model<ICourse>('Course', CourseSchema)
