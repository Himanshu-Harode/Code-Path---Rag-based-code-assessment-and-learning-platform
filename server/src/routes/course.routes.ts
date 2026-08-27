import { Router } from 'express'
import multer from 'multer'
import { attachUser, requireClerkAuth } from '../middleware/auth.middleware.js'
import { getMyCourse, uploadCourse } from '../controllers/course.controller.js'

const router = Router()

// store file in memory (RAM) temporarily to pass to pdf-parse
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20mb limit
})

// Protect all course routes
router.use(requireClerkAuth, attachUser)

router.post('/upload', upload.single('file'), uploadCourse)
router.get('/', getMyCourse)

export default router
