import { VectorChunk } from '../models/VectorChunk.js'
import { generateJson } from './llm.service.js'
import { embedQuery, searchSimilarChunks } from './ragQuery.service.js'

// 1. GENERATE LEARNING PLAN (TOPICS)
export const generateLearningPlan = async (
  courseId: string,
  _userId: string,
  courseTitle: string
) => {
  const chunks = await VectorChunk.find({ courseId })
    .sort({ chunkIndex: 1 })
    .limit(12)

  const context = chunks
    .map((c) => c.text)
    .join('\n\n')
    .slice(0, 12000)

  const prompt = `Course title: "${courseTitle}"
From this textbook context, extract 6-8 learning topics in logical order.
Return JSON: { "topics": ["Topic1", "Topic2"] }

Context:
${context}`

  const data = await generateJson<{ topics: string[] }>(prompt)
  if (!Array.isArray(data.topics) || !data.topics.length) {
    throw new Error('Invalid topics JSON from LLM')
  }

  return data.topics
}

// 2. GENERATE CODING QUESTIONS FOR A TOPIC
export const generateCodingQuestion = async (
  courseId: string,
  userId: string,
  topic: string,
  difficulty: string,
  count = 3
) => {
  const queryEmbedding = await embedQuery(
    ` Programming coding questions and concepts algorithms about ${topic}`
  )
  const hits = await searchSimilarChunks({
    queryEmbedding,
    courseId,
    userId,
    limit: 8,
  })
  const context = hits
    .map((h) => h.text)
    .join('\n\n')
    .slice(0, 10000)

  const prompt = `You are an expert platform like LeetCode. 
  Create ${count} coding questions about "${topic}" at a "${difficulty}" difficulty level.
    IMPORTANT:
    1. Base the questions strictly on the provided textbook context.
    2. The difficulty field MUST be exactly "${difficulty}".
    3. Do not use "beginner", "intermediate", or "advanced" as the difficulty.
    4. Use only "${difficulty}".
    5. Return valid JSON only.

    Context:
    ${context}
  Return a strict JSON object with a "questions" array.

{
  "questions": [
    {
      "title": "Short clear title",
      "description": "Detailed problem statement in markdown",
      "difficulty": "${difficulty}",
      "examples": [
        {
          "input": "...",
          "output": "...",
          "explanation": "..."
        }
      ],
      "testCases": [
        {
          "input": "...",
          "expectedOutput": "...",
          "isHidden": false
        },
        {
          "input": "...",
          "expectedOutput": "...",
          "isHidden": true
        }
      ],
      "hints": ["Hint 1", "Hint 2", "Hint 3"],
      "referenceSolution": "Python code solving the problem optimally"
    }
  ]
}`

  const data = await generateJson<{ questions: any[] }>(prompt)
  const list = data.questions || []
  return list.map((q) => ({
    ...q,
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty)
      ? q.difficulty
      : difficulty,
  }))
}
