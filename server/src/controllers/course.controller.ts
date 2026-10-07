import type { Request, Response } from 'express'
import { Course } from '../models/Course.js'
import {
  chunkText,
  extractTextFromPDF,
  processAndSaveChunks,
} from '../services/rag.service.js'
import mongoose from 'mongoose'
import { VectorChunk } from '../models/VectorChunk.js'

export const uploadCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'No pdf file provided',
      })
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

    // 1.Create course record
    const course = await Course.create({
      userId,
      title: title || 'Untitled course',
      difficulty: difficulty || 'beginner',
      processingStatus: 'processing',
      isProcessed: false,
    })

    // 2. Send response immediately to frontend doesn't hang
    res.status(202).json({
      success: true,
      message: 'Upload successful. Processing PDF in background...',
      data: course,
    })

    //   3. Process RAG pipeline in background
    try {
      course.processingStatus = 'processing'
      course.isProcessed = false
      await course.save()
     
      // Step 1: Extract
      const rawText = await extractTextFromPDF(req.file.buffer)

      if (!rawText || rawText.trim().length === 0) {
        throw new Error('PDF extraction returned empty text')
      }
     

      if (!rawText || rawText.trim().length < 50) {
        throw new Error(
          `PDF extraction returned insufficient text: ${rawText.length} characters`
        )
      }

      // Step 2: Chunk
      const chunks = chunkText(rawText)

      if (chunks.length === 0) {
        throw new Error('Chunking produced 0 chunks')
      }

      // step 3: Embedding + MongoDB
      await processAndSaveChunks(
        chunks,
        course._id.toString(),
        userId.toString()
      )

      //  Step 4: Completed
      course.processingStatus = 'completed'
      course.isProcessed = true

      await course.save()

    } catch (bgError) {
      console.error(
        `❌ Background processing failed for course ${course._id} : `,
        bgError
      )
      course.processingStatus = 'failed'
      course.isProcessed = false
      await course.save()
    }
  } catch (error: any) {
    console.error('Upload course error:', error)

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

export const getCourseById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params

    if (!id || Array.isArray(id)) {
      res.status(400).json({
        success: false,
        message: 'Course ID is required',
      })
      return
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid course ID',
      })
      return
    }
    const course = await Course.findOne({
      _id: id,
      userId: req.mongoUser!._id,
    })
    if (!course) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      })
      return
    }
    res.status(200).json({
      success: true,
      data: course,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    })
  }
}
