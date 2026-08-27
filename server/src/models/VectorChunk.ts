import mongoose, { Schema, Document } from 'mongoose'

export interface IVectorChunk extends Document {
  courseId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  text: string
  embedding: number[]
  chunkIndex: number
}

const VectorChunkSchema = new Schema<IVectorChunk>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    embedding: {
      type: [Number],
      required: true,
    },
    chunkIndex: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
)

export const VectorChunk = mongoose.model<IVectorChunk>(
  'VectorChunk',
  VectorChunkSchema
)
