import { Router } from 'express'
import {
  attachUser,
  requireClerkAuth,
  requireRole,
} from '../middleware/auth.middleware.js'
import {
  getAllUsers,
  getCurrentUser,
  syncUser,
  updateMyPreferences,
} from '../controllers/user.controller.js'

const router = Router()

// Sync: verifies clerk token via requireClerkAuth
router.post('/sync', requireClerkAuth, syncUser)

// Current user routes: token + mongo user loaded
router.get('/me', requireClerkAuth, attachUser, getCurrentUser)
router.put('/me/preferences', requireClerkAuth, attachUser, updateMyPreferences)

// Admin only: token + mongo user loaded + role guard check
router.get('/', requireClerkAuth, attachUser, requireRole('admin'), getAllUsers)
export default router
