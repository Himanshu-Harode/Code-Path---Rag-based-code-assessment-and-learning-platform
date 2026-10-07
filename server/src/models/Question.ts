import mongoose, { Document, Schema } from 'mongoose'

export interface TestCase {
  input: string
  expectedOutput: string
  isHidden: boolean
}

export interface IQuestion extends Document {
  courseId: mongoose.Types.ObjectId
  topic: string
  title: string
  description: string
  difficulty: 'easy' | 'medium' | 'hard'
  examples: { input: string; output: string; explanation?: string }[]
  testCases: TestCase[]
  hints: string[]
  referenceSolution: string
  createdAt: Date
}

const QuestionSchema = new Schema<IQuestion>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    topic: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    examples: [
      {
        input: { type: String, required: true },
        output: { type: String, required: true },
        explanation: { type: String },
      },
    ],
    testCases: [
      {
        input: { type: String, required: true },
        expectedOutput: { type: String, required: true },
        isHidden: { type: Boolean, default: true },
      },
    ],
    hints: [{ type: String }],
    referenceSolution: { type: String, required: true },
  },
  { timestamps: true }
)

export const Question = mongoose.model<IQuestion>('Question', QuestionSchema)

QuestionSchema.index({ courseId: 1, topic: 1 }, { unique: true })
