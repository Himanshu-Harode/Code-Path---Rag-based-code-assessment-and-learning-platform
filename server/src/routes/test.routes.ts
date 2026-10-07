import { Router } from 'express'
import { attachUser, requireClerkAuth } from '../middleware/auth.middleware.js'
import {
  createPlan,
  createTopicQuestions,
  executeCode,
  getQuestionsByTopic,
} from '../controllers/test.controller.js'

const router = Router()

router.use(requireClerkAuth, attachUser)

router.post('/plan/:courseId', createPlan)
router.post('/questions/:courseId', createTopicQuestions)
router.get('/questions/:courseId/:topic', getQuestionsByTopic)
router.post('/execute', executeCode)

export default router
