import { Router } from 'express'
import {
  attachUser,
  requireClerAuth,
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
router.post('/sync', requireClerAuth, syncUser)

// Current user routes: token + mongo user loaded
router.get('/me', requireClerAuth, attachUser, getCurrentUser)
router.put('/me/preferences', requireClerAuth, attachUser, updateMyPreferences)

// Admin only: token + mongo user loaded + role guard check
router.get('/', requireClerAuth, attachUser, requireRole('admin'), getAllUsers)
export default router
