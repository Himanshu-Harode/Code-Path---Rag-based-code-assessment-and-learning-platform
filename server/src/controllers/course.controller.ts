import type { Request, Response } from 'express'
import { Course } from '../models/Course.js'
import {
  chunkText,
  extractTextFromPDF,
  processAndSaveChunks,
} from '../services/rag.service.js'

export const uploadCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No pdf file provided' })
      return
    }
    if (req.file.mimetype !== 'application/pdf') {
      res
        .status(400)
        .json({ success: false, message: 'Only PDF files are allowed' })
      return
    }
    const { title, difficulty } = req.body
    const userId = req.mongoUser!._id

    //    1.Create course record
    const course = await Course.create({
      userId,
      title: title || 'Untitled course',
      difficulty: difficulty || 'beginner',
    })

    // 2. Send response immediately to frontend doesn't hang
    res.status(202).json({
      success: true,
      message: 'Upload successful. Processing PDF in background...',
      data: course,
    })

    //   3. Process RAG pipeline in background
    try {
      const rawText = await extractTextFromPDF(req.file.buffer)
      const chunks = chunkText(rawText)

      await processAndSaveChunks(
        chunks,
        course._id.toString(),
        userId.toString()
      )
      course.processingStatus = 'completed'
      //   mark as processed
      course.isProcessed = true
      await course.save()
      console.log(
        `✅ Course ${course._id} processed. ${chunks.length} chunks saved`
      )
    } catch (bgError) {
      course.processingStatus = 'failed'
      course.isProcessed = false
      console.error(
        `❌ Background processing failed for course ${course._id} : `,
        bgError
      )
    }
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const getMyCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const courses = await Course.find({ userId: req.mongoUser!._id }).sort({
      createdAt: -1,
    })
    res.status(200).json({ success: true, data: courses })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}
