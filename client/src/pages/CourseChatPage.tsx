import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getCourseById, type Course } from '@/lib/api/course.api'
import { askRag, type RagSource } from '@/lib/api/rag.api'
import { useUserStore } from '@/store/user.store'
import {
  ArrowLeft,
  Bot,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  Sparkles,
  User,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
type Msg = {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: RagSource[]
}

export default function CourseChatPage() {
  const { id = '' } = useParams()
  const { mongoUser } = useUserStore()
  const bottomRef = useRef<HTMLDivElement>(null)

  const [course, setCourse] = useState<Course | null>(null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [expandedSources, setExpandedSources] = useState<string | null>(null)
  const [messages, setMessages] = useState<Msg[]>([])

  //   Load courses + Greeting
  useEffect(() => {
    if (!id) return
    ;(async () => {
      try {
        const res = await getCourseById(id)
        setCourse(res.data)
        const tone = mongoUser?.aiTone || 'standard'
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content:
              tone === 'hinglish'
                ? `Namaste! Main **${res.data.title}** ke uploaded material se doubts clear karunga.`
                : `Hi! I'll answer from **${res.data.title}**.`,
          },
        ])
      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Course not found')
      }
    })()
  }, [id, mongoUser?.aiTone])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async () => {
    const q = input.trim()
    if (!q || !id || loading) return

    if (
      course &&
      !course.isProcessed &&
      course.processingStatus !== 'completed'
    ) {
      toast.error('Course is still processing')
      return
    }

    const userMsg: Msg = {
      id: crypto.randomUUID(),
      role: 'user',
      content: q,
    }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await askRag(id, q)
      const sources =
        (res.data as any).sources ?? (res.data as any).source ?? []

      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: res.data.answer,
          sources,
        },
      ])
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'RAG request failed')
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            'Sorry — I could not answer that. Check if the course is fully indexed.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="h-full min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="h-16 border-b border-border bg-[#13131a] px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/courses">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground shrink-0 "
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Back
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="text-white font-semibold text-sm sm:text-base truncate">
              {course?.title || 'AI Tutor'}
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Answers grounded in your PDF
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="border-indigo-500/30 bg-indigo-500/10 text-indigo-300 capitalize shrink-0"
        >
          <Sparkles className="w-3 h-3 mr-1" />
          {mongoUser?.aiTone || 'hinglish'}
        </Badge>
      </header>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto space-y-4 pb-4">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-indigo-400" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-md'
                      : 'bg-card border border-border text-gray-200 rounded-bl-md'
                  }`}
                >
                  {m.role === 'assistant' ? (
                    <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-[#0d0d14] prose-pre:border prose-pre:border-border prose-code:text-indigo-300">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}

                  {/* Sources */}
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/60">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSources((x) => (x === m.id ? null : m.id))
                        }
                        className="flex items-center gap-1 text-xs text-indigo-300 hover:text-indigo-200"
                      >
                        {expandedSources === m.id ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                        {m.sources.length} source chunk
                        {m.sources.length > 1 ? 's' : ''} from PDF
                      </button>

                      <AnimatePresence>
                        {expandedSources === m.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-2 space-y-2">
                              {m.sources.map((s) => (
                                <Card
                                  key={`${m.id}-${s.chunkIndex}`}
                                  className="bg-[#0d0d14] border-border p-2.5 text-xs text-muted-foreground"
                                >
                                  <div className="flex justify-between mb-1">
                                    <span className="text-indigo-300">
                                      Chunk #{s.chunkIndex}
                                    </span>
                                    <span className="text-emerald-400/80">
                                      score {(s.score * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                  <p className="line-clamp-3">{s.preview}…</p>
                                </Card>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                {m.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-linear-to-r from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-muted-foreground text-sm pl-11"
            >
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              Searching your PDF…
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Composer */}
      <div className="border-t border-border bg-[#13131a] p-4">
        <div className="max-w-3xl mx-auto flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={
              mongoUser?.aiTone === 'hinglish'
                ? 'Yahan doubt likho… (Enter to send)'
                : 'Ask from your document… (Enter to send)'
            }
            rows={1}
            className="min-h-11 max-h-32 resize-none bg-[#0d0d14] border-border focus-visible:ring-indigo-500"
          />
          <Button
            onClick={send}
            disabled={loading || !input.trim()}
            className="h-11 px-4 bg-indigo-600 hover:bg-indigo-700 shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground text-center mt-2 max-w-3xl mx-auto">
          Shift+Enter for new line · Answers use retrieval from your uploaded
          PDF
        </p>
      </div>
    </div>
  )
}
