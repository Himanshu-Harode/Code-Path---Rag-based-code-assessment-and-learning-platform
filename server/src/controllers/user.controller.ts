import type { Request, Response } from 'express'
import { User } from '../models/users.model.js'
import { getAuth } from '@clerk/express'

// @desc Create or register a user
// @route POST /api/users/sync
// @access Private (requries Clerk token, NOT attachUser - user may not exists yet)

export const syncUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId: clerkId } = getAuth(req)

    if (!clerkId) {
      res.status(401).json({ success: false, message: 'Unauthorized' })
      return
    }

    const { name, email } = req.body

    if (!name || !email) {
      res
        .status(400)
        .json({ success: false, message: 'name and email are required' })
      return
    }

    // Already synced? Return existing
    let user = await User.findOne({ clerkId })
    if (user) {
      res.status(200).json({ success: true, data: user, isNew: false })
      return
    }

    // create new mongodb user
    user = await User.create({
      clerkId,
      name,
      email: email.toLowerCase().trim(),
    })

    res.status(201).json({ success: true, data: user, isNew: true })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// @desc Get current logged-in user's profile
// @route GET /api/users/me
// @access Private (requires attachUser)
export const getCurrentUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  // attach user already loaded it
  res.json({ success: true, data: req.mongoUser })
}

// @desc Update own Preferences (Language, AI tone, Skill Level)
// @route Put /api/users/me/preferences
// @access Private (requires attachUser)
export const updateMyPreferences = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { preferredLanguage, aiTone, skillLevel } = req.body

    const user = await User.findByIdAndUpdate(
      req.mongoUser!._id,
      {
        preferredLanguage,
        aiTone,
        skillLevel,
        onboarded: true, // mark user as onboarded when they update preferences
      },
      { new: true, runValidators: true }
    )

    res.status(200).json({ success: true, data: user })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// =========== ADMIN ONLY =============

// @desc Get all users (admin dashboard)
// @route GET /api/users
// @access Private (requires attachUser + requireRole('admin'))

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select(' -__v').sort({ createdAt: -1 })

    res.json({ success: true, count: users.length, data: users })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}
