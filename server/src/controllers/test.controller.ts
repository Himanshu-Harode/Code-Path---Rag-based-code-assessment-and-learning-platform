import type { Request, Response } from 'express'
import { Course } from '../models/Course.js'
import {
  generateCodingQuestion,
  generateLearningPlan,
} from '../services/testGenerator.service.js'
import { Question } from '../models/Question.js'
import { executeCodeOnOneCompiler } from '../services/oneCompiler.service.js'
// 1. Generate and save the Topics Plan for a Course
export const createPlan = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params
    const userId = req.mongoUser!._id
    if (!courseId || typeof courseId !== 'string') {
      throw new Error('Invalid course ID provided') // Or return a 400 response
    }
    const course = await Course.findOne({
      _id: courseId,
      userId,
    })
    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' })
      return
    }

    const topics = await generateLearningPlan(
      courseId,
      userId.toString(),
      course.title
    )
    course.topics = topics
    await course.save()

    res.json({ success: true, data: topics })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// 2. Generate questions for a specific topic
export const createTopicQuestions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId } = req.params
    const { topic } = req.body
    const userId = req.mongoUser!._id

    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      res.status(400).json({ success: false, message: 'topic is required' })
      return
    }
    // Check if we already generated questions for this topic
    if (!courseId || typeof courseId !== 'string') {
      res
        .status(400)
        .json({ success: false, message: 'Invalid course ID provided' })
      return
    }

    const existing = await Question.find({ courseId, topic })
    if (existing.length > 0) {
      res.json({
        success: true,
        message: 'Loaded existing questions',
        data: existing,
      })
      return
    }

    const course = await Course.findOne({ _id: courseId, userId })
    if (!course) {
      res.status(404).json({
        success: false,
        message: 'Course not found',
      })
      return
    }
    const questionDifficultyMap = {
      beginner: 'easy',
      intermediate: 'medium',
      advanced: 'hard',
    } as const

    const courseDifficulty = course?.difficulty || 'beginner'
    const questionDifficulty =
      questionDifficultyMap[
        courseDifficulty as keyof typeof questionDifficultyMap
      ]

    // Generate new questions
    const generatedQuestions = await generateCodingQuestion(
      courseId,
      userId.toString(),
      topic,
      questionDifficulty,
      5
    )

    const clean = generatedQuestions.filter(
      (q: any) =>
        q?.title &&
        q?.description &&
        Array.isArray(q?.testCases) &&
        q.testCases.length
    )
    // Add courseId and topic to each question before saving
    const questionsToSave = clean.map((q: any) => ({
      ...q,
      courseId,
      topic: topic.trim(),
    }))
    if (!questionsToSave.length) {
      res
        .status(500)
        .json({ success: false, message: 'LLM returned no valid questions' })
      return
    }
    const savedQuestions = await Question.insertMany(questionsToSave)

    res.json({
      success: true,
      message: 'Generated new questions',
      data: savedQuestions,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// 3. Get questions to display in LeetCode UI
export const getQuestionsByTopic = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { courseId, topic } = req.params

    // Check if we already generated questions for this topic
    if (!courseId || typeof courseId !== 'string') {
      throw new Error('Invalid course ID provided') // Or return a 400
      return
    }
    if (!topic || typeof topic !== 'string') {
      res
        .status(400)
        .json({ success: false, message: 'Invalid topic provided' })
      return
    }
    const questions = await Question.find({ courseId, topic })
    res.json({ success: true, data: questions })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const executeCode = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { code, language, testCases } = req.body

    if (!code || !language || !testCases || !Array.isArray(testCases)) {
      res.status(400).json({ success: false, message: 'Invalid payload' })
      return
    }

    const results = []
    let passedCount = 0

    // Run code against each test case
    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i]

      // 2. Change the function call here
      const runResult = await executeCodeOnOneCompiler(language, code, tc.input)

      const actualOutput = runResult.stdout ? runResult.stdout.trim() : ''
      const expected = tc.expectedOutput.trim()
      const norm = (s: string) => s.replace(/\r\n/g, '\n').trimEnd()
      const isPassed =
        norm(actualOutput) === norm(expected) && runResult.code === 0

      if (isPassed) passedCount++

      results.push({
        testCaseIndex: i + 1,
        input: tc.input,
        expectedOutput: expected,
        actualOutput,
        error: runResult.stderr || null,
        isPassed,
        isHidden: tc.isHidden,
      })
    }

    res.json({
      success: true,
      data: {
        results,
        passedCount,
        totalCount: testCases.length,
        allPassed: passedCount === testCases.length,
      },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
}
