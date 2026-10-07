import Groq from 'groq-sdk'

const apiKey = process.env.GROQ_API_KEY
if (!apiKey) {
  throw new Error('GROQ_API_KEY is missing. Check your server/.env file.')
}

const groq = new Groq({ apiKey })

const MODEL = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b'

export function cleanJsonResponse(text: string): string {
  let t = (text || '').trim()
  t = t.replace(/^```json\s*/i, '').replace(/^```\s*/i, '') 

  t = t.replace(/\s*```$/i, '')
  const a = t.indexOf('['),
    b = t.indexOf('{')
  const start = a === -1 ? b : b === -1 ? a : Math.min(a, b)
  if (start > 0) t = t.slice(start)
  const end = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}'))
  if (end !== -1) t = t.slice(0, end + 1)
  return t.trim()
}

export async function generateText(
  prompt: string,
  opts?: { json?: boolean; temperature?: number }
): Promise<string> {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY missing — get free key at console.groq.com')
  }

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: opts?.json
          ? 'You are a helpful assistant. Reply with valid JSON only. No markdown.'
          : 'You are a helpful coding tutor.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: opts?.temperature ?? 0.4,
    ...(opts?.json ? { response_format: { type: 'json_object' } } : {}),
  })

  return completion.choices[0]?.message?.content?.trim() || ''
}

export async function generateJson<T = unknown>(prompt: string): Promise<T> {
  const raw = await generateText(prompt, { json: true, temperature: 0.3 })
  return JSON.parse(cleanJsonResponse(raw)) as T
}
