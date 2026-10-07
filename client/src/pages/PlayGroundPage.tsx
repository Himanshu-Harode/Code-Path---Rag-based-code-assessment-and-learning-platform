import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router' // Note: 'react-router-dom', not 'react-router'
import Editor from '@monaco-editor/react'
import ReactMarkdown from 'react-markdown'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronRight,
  Clock,
  Keyboard,
  Lightbulb,
  Loader2,
  Play,
  Send,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  getQuestionsByTopic,
  executeCode,
  type Question,
  type ExecutionResponse,
} from '@/lib/api/test.api'

// Boilerplate code templates for each language
const CODE_TEMPLATES: Record<string, string> = {
  python: `import sys\n\ndef solve():\n    # Read input from stdin\n    data = sys.stdin.read().split()\n    if not data: return\n    \n    # Your logic here\n    # print(result)\n\nif __name__ == '__main__':\n    solve()`,
  javascript: `const fs = require('fs');\n\nfunction solve() {\n    // Read input from stdin\n    const input = fs.readFileSync('/dev/stdin', 'utf-8').trim().split(/\\s+/);\n    if (!input.length || input[0] === '') return;\n    \n    // Your logic here\n    // console.log(result);\n}\n\nsolve();`,
  java: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        \n        // Your logic here\n        // System.out.println(result);\n        \n        scanner.close();\n    }\n}`,
  cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    // Your logic here\n    // cout << result << endl;\n    return 0;\n}`,
}

export default function PlaygroundPage() {
  const { courseId, topic } = useParams()
  console.log('PLAYGROUND PARAMS:', {
    courseId,
    topic,
  })
  // Data State
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  // Editor State
  const [language, setLanguage] = useState('python')
  const [code, setCode] = useState(CODE_TEMPLATES['python'])

  // Execution State
  const [isRunning, setIsRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [executionResult, setExecutionResult] = useState<
    ExecutionResponse['data'] | null
  >(null)

  // UI State
  const [revealedHints, setRevealedHints] = useState<number>(0)
  const [aiSuggestionOpen, setAiSuggestionOpen] = useState(false)

  // Fetch Questions on Load
  useEffect(() => {
    const fetchQuestions = async () => {
      if (!courseId || !topic) {
        console.error('Missing route params:', {
          courseId,
          topic,
        })

        toast.error('Invalid course or topic')
        setIsLoading(false)
        return
      }
      try {
        setIsLoading(true)

        console.log('Fetching questions:', {
          courseId,
          topic,
        })

        const res = await getQuestionsByTopic(courseId, topic)

        console.log('Questions API response:', res)

        if (res.data && res.data.length > 0) {
          setQuestions(res.data)
        } else {
          setQuestions([])
          toast.error('No questions found for this topic.')
        }
      } catch (error: any) {
        console.error('Failed to load questions:', error)

        toast.error(
          error?.response?.data?.message ||
            error?.response?.data?.error ||
            'Failed to load questions.'
        )

        setQuestions([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchQuestions()
  }, [courseId, topic])

  // Handle Language Change
  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang)
    // Only replace code if it hasn't been heavily modified (simple check: if it's a default template)
    const isDefault = Object.values(CODE_TEMPLATES).includes(code)
    if (isDefault || code.trim() === '') {
      setCode(CODE_TEMPLATES[newLang])
    }
  }

  // Handle Code Execution (Run = visible test cases only)
  const handleRun = async () => {
    if (!question) return
    setIsRunning(true)
    setExecutionResult(null)
    setAiSuggestionOpen(false)

    try {
      const visibleTestCases = question.testCases.filter((tc) => !tc.isHidden)
      const res = await executeCode(code, language, visibleTestCases)
      setExecutionResult(res.data)

      if (res.data.allPassed) toast.success('Sample test cases passed!')
      else toast.error('Some sample test cases failed.')
    } catch (error) {
      toast.error('Execution failed. Check backend connection.')
    } finally {
      setIsRunning(false)
    }
  }

  // Handle Code Submission (Submit = all test cases)
  const handleSubmit = async () => {
    if (!question) return
    setIsSubmitting(true)
    setExecutionResult(null)
    setAiSuggestionOpen(false)

    try {
      const res = await executeCode(code, language, question.testCases)
      setExecutionResult(res.data)

      if (res.data.allPassed) {
        toast.success('Correct! All hidden test cases passed. 🎉')
        // NOTE: Later, we will trigger an API here to save the score and get an AI Code Review
      } else {
        toast.error('Submission failed. Review hidden test cases.')
        setAiSuggestionOpen(true) // Auto-open AI help on failure
      }
    } catch (error) {
      toast.error('Submission failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col min-w-0 bg-[#0f0f11] h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400">Loading your coding challenges...</p>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="flex-1 flex flex-col min-w-0 bg-[#0f0f11] h-screen items-center justify-center">
        <p className="text-gray-400">
          No questions available. Generate a plan first.
        </p>
        <Link to={`/courses`} className="text-indigo-400 mt-2 hover:underline">
          Go back to Courses
        </Link>
      </div>
    )
  }

  const question = questions[currentIdx]

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#0f0f11] h-[calc(100vh-64px)]">
      {/* TOP HEADER */}
      <header className="h-16 border-b border-[#2a2a35] flex items-center justify-between px-6 bg-[#13131a] shrink-0">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground mr-2"
          >
            <Link
              to={`/courses/${courseId}/chat`}
              className="flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Chat
            </Link>
          </Button>
          <h1 className="text-white font-semibold text-lg hidden sm:block truncate max-w-md">
            {question.title}
          </h1>
          <Badge
            variant="outline"
            className={`
            ${question.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : ''}
            ${question.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' : ''}
            ${question.difficulty === 'hard' ? 'bg-red-500/10 text-red-400 border-red-500/30' : ''}
            capitalize
          `}
          >
            {question.difficulty}
          </Badge>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center gap-3">
          <span className="text-gray-400 text-sm">
            Question {currentIdx + 1} of {questions.length}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="border-[#2a2a35] bg-[#16161e] text-gray-300"
            disabled={currentIdx === 0}
            onClick={() => {
              setCurrentIdx((c) => c - 1)
              setExecutionResult(null)
              setRevealedHints(0)
            }}
          >
            Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-[#2a2a35] bg-[#16161e] text-gray-300"
            disabled={currentIdx === questions.length - 1}
            onClick={() => {
              setCurrentIdx((c) => c + 1)
              setExecutionResult(null)
              setRevealedHints(0)
            }}
          >
            Next
          </Button>
        </div>
      </header>

      {/* SPLIT LAYOUT */}
      <div className="flex-1 flex flex-col overflow-hidden p-4 gap-4">
        {/* TOP ROW: Problem Statement & Hints */}
        <div className="bg-[#16161e] border border-[#2a2a35] rounded-xl p-5 shrink-0 flex flex-col max-h-[40%] overflow-y-auto">
          <div className="flex items-start justify-between">
            <div className="w-full max-w-4xl pr-4">
              <h2 className="text-white font-semibold text-lg">
                {question.title}
              </h2>
              <div className="text-gray-300 text-sm mt-3 prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-[#0d0d14] prose-pre:border-[#2a2a35]">
                <ReactMarkdown>{question.description}</ReactMarkdown>
              </div>

              {/* Examples Rendering */}
              {question.examples.length > 0 && (
                <div className="mt-4 space-y-3">
                  {question.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="bg-[#0d0d14] border border-[#2a2a35] rounded-lg p-3 text-sm font-mono text-gray-300"
                    >
                      <p>
                        <span className="text-indigo-400 font-semibold font-sans">
                          Input:
                        </span>{' '}
                        {ex.input}
                      </p>
                      <p className="mt-1">
                        <span className="text-indigo-400 font-semibold font-sans">
                          Output:
                        </span>{' '}
                        {ex.output}
                      </p>
                      {ex.explanation && (
                        <p className="mt-2 text-gray-500 font-sans text-xs border-t border-[#2a2a35] pt-2">
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Hints */}
              <div className="flex flex-col gap-2 mt-5">
                {question.hints.map((hint, idx) => (
                  <div key={idx} className="w-full">
                    {revealedHints > idx ? (
                      <div className="text-sm bg-yellow-500/10 border border-yellow-500/20 text-yellow-200/90 px-4 py-2.5 rounded-lg flex items-start gap-3">
                        <Lightbulb className="w-4 h-4 mt-0.5 shrink-0 text-yellow-400" />
                        <p>{hint}</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRevealedHints(idx + 1)}
                        disabled={revealedHints !== idx}
                        className={`text-xs px-4 py-2 rounded-lg transition flex items-center gap-2 border
                          ${
                            revealedHints === idx
                              ? 'bg-[#2a2a35] hover:bg-[#3b3b4f] text-gray-300 border-[#3b3b4f] cursor-pointer'
                              : 'bg-[#13131a] text-gray-600 border-[#1e1e2d] cursor-not-allowed opacity-50'
                          }`}
                      >
                        <Lightbulb
                          className={`w-3.5 h-3.5 ${revealedHints === idx ? 'text-yellow-400' : 'text-gray-600'}`}
                        />
                        Reveal Hint {idx + 1}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Editor + Console */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
          {/* CODE EDITOR */}
          <div className="lg:col-span-2 bg-[#16161e] border border-[#2a2a35] rounded-xl overflow-hidden flex flex-col">
            <div className="bg-[#1a1a24] border-b border-[#2a2a35] px-4 flex items-center gap-2 h-10 shrink-0">
              <div className="flex items-center gap-2 mr-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
              </div>
              <span className="text-gray-400 text-xs bg-[#2a2a35] px-3 py-1 rounded-md font-mono">
                solution.
                {language === 'python'
                  ? 'py'
                  : language === 'javascript'
                    ? 'js'
                    : language}
              </span>

              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="ml-2 bg-transparent text-gray-400 text-xs outline-none cursor-pointer hover:text-white"
              >
                <option value="python">Python 3</option>
                <option value="javascript">JavaScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            </div>

            <div className="flex-1 w-full relative pt-2">
              <Editor
                height="100%"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  padding: { top: 16, bottom: 16 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                }}
              />
            </div>

            <div className="bg-[#1a1a24] border-t border-[#2a2a35] px-4 py-3 flex items-center justify-between shrink-0">
              <div className=" items-center gap-4 text-xs text-gray-500 hidden sm:flex">
                <span className="flex items-center gap-1">
                  <Keyboard className="w-3.5 h-3.5" /> Tab: 4 spaces
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Auto-saved
                </span>
              </div>
              <div className="flex gap-3 ml-auto">
                <Button
                  variant="outline"
                  onClick={handleRun}
                  disabled={isRunning || isSubmitting}
                  className="bg-transparent border-[#2a2a35] text-gray-300 hover:bg-[#2a2a35] hover:text-white"
                >
                  {isRunning ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4 mr-2" />
                  )}
                  Run Code
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isRunning || isSubmitting}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Submit
                </Button>
              </div>
            </div>
          </div>

          {/* CONSOLE / RESULTS PANEL */}
          <div className="bg-[#16161e] border border-[#2a2a35] rounded-xl flex flex-col overflow-hidden">
            <div className="bg-[#1a1a24] border-b border-[#2a2a35] px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-gray-400" />
                <span className="text-white text-sm font-medium">Console</span>
              </div>
              {executionResult && (
                <span className="text-gray-400 text-xs">
                  Test Cases:{' '}
                  <span
                    className={
                      executionResult.allPassed
                        ? 'text-emerald-400'
                        : 'text-yellow-400'
                    }
                  >
                    {executionResult.passedCount}
                  </span>
                  /{executionResult.totalCount} Passed
                </span>
              )}
            </div>

            <div className="flex-1 p-4 overflow-auto font-mono text-sm space-y-3">
              {!executionResult && !isRunning && !isSubmitting && (
                <div className="text-gray-500 flex h-full items-center justify-center text-center p-4">
                  Run or Submit your code to see results here.
                </div>
              )}

              {(isRunning || isSubmitting) && (
                <div className="text-indigo-400 flex flex-col h-full items-center justify-center gap-3">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Executing on remote server...</span>
                </div>
              )}

              {executionResult &&
                executionResult.results.map((r) => (
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={r.testCaseIndex}
                    className={`flex items-start gap-2 p-3 rounded border ${r.isPassed ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400' : 'bg-red-500/5 border-red-500/10 text-red-400'}`}
                  >
                    {r.isPassed ? (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    )}
                    <div className="w-full overflow-hidden">
                      <div className="font-semibold text-xs mb-1">
                        Test Case {r.testCaseIndex} {r.isHidden && '(Hidden)'}
                      </div>

                      {!r.isHidden && (
                        <div className="text-gray-400 text-xs mt-1 bg-[#0d0d14] p-2 rounded truncate">
                          <span className="text-gray-500">Input:</span>{' '}
                          {r.input} <br />
                          <span className="text-gray-500">Expected:</span>{' '}
                          {r.expectedOutput}
                        </div>
                      )}

                      {!r.isPassed && (
                        <div className="text-red-400/80 text-xs mt-2 bg-red-950/30 p-2 rounded w-full overflow-x-auto whitespace-pre">
                          {r.error
                            ? `Error:\n${r.error}`
                            : `Your Output:\n${r.actualOutput || 'Empty/None'}`}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
            </div>

            {/* AI Suggestion Box for Failed Submissions */}
            <AnimatePresence>
              {executionResult && !executionResult.allPassed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="border-t border-[#2a2a35] bg-[#1e1e2d] shrink-0"
                >
                  <button
                    onClick={() => setAiSuggestionOpen(!aiSuggestionOpen)}
                    className="w-full p-3 flex items-center justify-between text-indigo-300 text-xs hover:bg-[#2a2a35] transition"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      <span>AI Code Review Available</span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 text-gray-500 transition-transform ${aiSuggestionOpen ? 'rotate-90' : ''}`}
                    />
                  </button>

                  {aiSuggestionOpen && (
                    <div className="p-4 pt-0 text-sm text-gray-300 border-t border-[#2a2a35]/50 bg-[#1a1a24]">
                      Your code failed some test cases. Need help?
                      <Button
                        size="sm"
                        className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700 text-xs"
                        onClick={() =>
                          toast.info(
                            'AI Review generating... (Backend coming soon)'
                          )
                        }
                      >
                        <Bot className="w-3.5 h-3.5 mr-2" /> Request AI Review
                      </Button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
