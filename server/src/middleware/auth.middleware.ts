import { getAuth } from '@clerk/express'
import type { NextFunction, Request, Response } from 'express'
import { User, type IUser } from '../models/users.model.js'

// Extend Express Request interface to include mongoUser property
declare global {
  namespace Express {
    interface Request {
      mongoUser?: IUser
    }
  }
}

// Custom Auth Gaurd replacing depricated requireAuth()
export const requireClerAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { userId } = getAuth(req)

  if (!userId) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: No valid clerk token provided',
    })
    return
  }
  next()
}

// Loads MongoDB user user associated with the verified Cler userId
export const attachUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = getAuth(req)

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' })
      return
    }

    const user = await User.findOne({ clerkId: userId })

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not synced. Call /api/users/sync first.',
      })
      return
    }
    req.mongoUser = user
    next()
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// Role gaurd middleware : user After attachUser. Checks if the user has the required role. If not, returns 403 error.
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.mongoUser) {
      res.status(401).json({ success: false, message: 'Unauthorized' })
      return
    }

    if (!roles.includes(req.mongoUser.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required role : ${roles.join(' or ')}`,
      })
      return
    }
    next()
  }
}
