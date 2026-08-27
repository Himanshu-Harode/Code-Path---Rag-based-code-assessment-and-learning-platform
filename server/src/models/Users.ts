import mongoose, { Schema, Document } from 'mongoose'

export type UserRole = 'student' | 'admin' | 'teacher'

export interface IUser extends Document {
  clerkId: string
  name: string
  email: string
  role: UserRole
  preferredLanguage: 'python' | 'javascript' | 'java' | 'cpp'
  aiTone: 'hinglish' | 'standard' | 'professional'
  skillLevel: 'beginner' | 'intermediate' | 'advanced'
  onboarded: boolean
  problemsSolved: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
}

const UserSchema: Schema<IUser> = new Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['student', 'admin', 'teacher'],
      default: 'student',
    },
    preferredLanguage: {
      type: String,
      enum: ['python', 'javascript', 'java', 'cpp'],
      default: 'python',
    },

    aiTone: {
      type: String,
      enum: ['hinglish', 'standard', 'professional'],
      default: 'hinglish',
    },
    skillLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },

    onboarded: {
      type: Boolean,
      default: false,
    },
    problemsSolved: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Problem',
      },
    ],
  },
  {
    timestamps: true,
  }
)

export const User = mongoose.model<IUser>('User', UserSchema)
