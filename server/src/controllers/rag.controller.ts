import type { Request, Response } from 'express'
import { Course } from '../models/Course.js'
import { askCourseQuestion } from '../services/ragQuery.service.js'

export const queryCourseRag = async (req: Request, res: Response) => {
  try {
    const { question, courseId } = req.body
    const user = req.mongoUser!

    if (
      !question ||
      typeof question !== 'string' ||
      question.trim().length < 2
    ) {
      res.status(400).json({ success: false, message: 'question is required' })
      return
    }
    if (!courseId) {
      res.status(400).json({ success: false, message: 'courseId is required' })
      return
    }

    const course = await Course.findOne({
      _id: courseId,
      userId: user._id,
    })

    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' })
      return
    }

    if (!course.isProcessed || course.processingStatus !== 'completed') {
      res.status(400).json({
        success: false,
        message:
          'Course is still processing. Try again when status is completed',
        processingStatus: course.processingStatus,
      })
      return
    }

    const result = await askCourseQuestion({
      question: question.trim(),
      courseId: course._id.toString(),
      userId: user._id.toString(),
      tone: user.aiTone,
      preferredLanguage: user.preferredLanguage,
    })

    res.json({
      success: true,
      data: {
        answer: result.answer,
        sources: result.sources,
        courseId: course._id,
        tone: user.aiTone,
      },
    })
  } catch (error: any) {
    console.error('Rag query error: ', error)
    res.status(500).json({ success: false, error: error.message })
  }
}
