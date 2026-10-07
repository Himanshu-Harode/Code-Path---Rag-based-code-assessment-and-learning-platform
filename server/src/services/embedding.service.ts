import { pipeline, type FeatureExtractionPipeline } from '@xenova/transformers'

let extractorPromise: Promise<FeatureExtractionPipeline> | null = null

function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = pipeline(
      'feature-extraction',
      process.env.EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2'
    ) as Promise<FeatureExtractionPipeline>
  }
  return extractorPromise
}

export async function embedText(text: string): Promise<number[]> {
  const clean = text.replace(/\s+/g, ' ').trim().slice(0, 8000) // Limit to first 8000 characters

  if (!clean) {
    throw new Error('Cannot embed empty text')
  }

  const extractor = await getExtractor()
  const output = await extractor(clean, { pooling: 'mean', normalize: true })

  return Array.from(output.data as Float32Array)
}

export const EMBEDDING_DIMS = 384 // For the all-MiniLM-L6-v2 model
