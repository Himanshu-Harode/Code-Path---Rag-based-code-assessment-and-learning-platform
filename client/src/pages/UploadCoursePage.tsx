import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getCourseById, uploadCourse, type Course } from '@/lib/api/course.api'
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  MoveRight,
  Upload,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
export default function UploadCoursePage() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState('beginner')
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [course, setCourse] = useState<Course | null>(null)
  const [progress, setProgress] = useState(0)

  //   Fake smooth progress while backend processes (real status still polled)
  useEffect(() => {
    if (
      !course ||
      course.processingStatus === 'completed' ||
      course.processingStatus === 'failed'
    ) {
      return
    }

    setProgress(12)
    const t = setInterval(() => {
      setProgress((p) => (p >= 90 ? 90 : p + Math.random() * 8))
    }, 1200)
    return () => clearInterval(t)
  }, [course?._id, course?.processingStatus])

  // Poll real status
  useEffect(() => {
    if (!course?._id) return

    if (course.processingStatus === 'completed' || course.isProcessed) {
      setProgress(100)
      return
    }
    if (course.processingStatus === 'failed') return

    const id = setInterval(async () => {
      try {
        const res = await getCourseById(course._id)
        setCourse(res.data)

        if (res.data.processingStatus === 'completed' || res.data.isProcessed) {
          setProgress(100)
          toast.success('Course indexed! Ready for AI tutor.')
        }
        if (res.data.processingStatus === 'failed') {
          toast.error('Processing failed. Try another pdf')
        }
      } catch (error) {}
    }, 2500)

    return () => clearInterval(id)
  }, [course?._id, course?.processingStatus, course?.isProcessed])

  const pickFile = (f: File | null) => {
    if (!f) return

    if (f.type !== 'application/pdf') {
      toast.error('Only pdf files are allowed')
      return
    }

    if (f.size > 20 * 1024 * 1024) {
      toast.error('Max file size is 20mb')
      return
    }

    setFile(f)
    if (!title) {
      setTitle(f.name.replace(/\.pdf$/i, ''))
    }
  }

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      pickFile(e.dataTransfer.files?.[0] || null)
    },
    [title]
  )

  const onSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!file) {
      toast.error('Select a PDF first')
      return
    }
    setUploading(true)

    try {
      const res = await uploadCourse(
        file,
        title.trim() || file.name,
        difficulty
      )
      setCourse(res.data)
      toast.success('Upload accepted - indexing in background...')
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          'Upload failed'
      )
    } finally {
      setUploading(false)
    }
  }

  const status = course?.processingStatus
  const done = status === 'completed' || course?.isProcessed
  const failed = status === 'failed'

  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-[#13131a] px-6 flex items-center justify-between sticky top-0 z-10 ">
        <div className="flex items-center gap-3">
          <Button
            variant={'ghost'}
            size={'sm'}
            className="text-muted-foreground"
          >
            <Link to="/courses" className='flex items-center gap-1'>
              <ArrowLeft className="w-4 h-4 mr-1" /> Courses
            </Link>
          </Button>
          <h1 className="text-white font-semibold text-lg hidden sm:block">
            Upload Textbook
          </h1>
        </div>
        {course && (
          <Badge
            variant={'outline'}
            className={
              done
                ? 'border-emerald-500/30 bg-emerald-500/20 text-emerald-400'
                : failed
                  ? 'border-red-500/30 bg-red-500/20 text-red-400'
                  : 'border-indigo-500/30 bg-indigo-500/20 text-indigo-300'
            }
          >
            {done ? 'Ready' : failed ? 'Failed' : 'Indexing...'}
          </Badge>
        )}
      </header>
      <div className="p-6 flex  justify-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-2xl "
        >
          <Card className="bg-card border-border shadow-2xl">
            <CardHeader>
              <CardTitle className="text-white text-2xl flex items-center gap-3">
                <Upload className="w-6 h-6 text-indigo-400" />
                Upload Textbook
              </CardTitle>
              <CardDescription>
                Upload PDF. AI will chunk + embed it for RAG retrieval.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={onSubmit} className="space-y-5">
                <motion.div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragOver(true)
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => inputRef.current?.click()}
                  animate={{
                    borderColor: dragOver ? 'rgb(99 102 241)' : 'rgb(42 42 53)',
                    scale: dragOver ? 1.01 : 1,
                  }}
                  className="border-2 border-dashed rounded-xl p-12 text-center cursor-pointer bg-[#0d0d14]/50 hover:bg-indigo-500/20 transition"
                >
                  <Input
                    ref={inputRef}
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => pickFile(e.target.files?.[0] || null)}
                  />
                  <FileText className="w-12 h-12 text-gray-600 mx-auto" />
                  <p className="text-gray-300 mt-3 font-medium">
                    {file ? file.name : 'Drag and drop your book here'}
                  </p>
                  <p className="text-gray-500 text-sm mt-1">
                    or <span className="text-indigo-400">browse files</span>
                  </p>
                  <p className="text-gray-600 text-xs mt-2">
                    Supports .pdf (Max 20MB)
                  </p>
                </motion.div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Course Name (e.g., DSA)"
                    className="bg-[#0d0d14] border-border"
                  />
                  <Select
                    value={difficulty}
                    onValueChange={(e) => {
                      if (e) setDifficulty(e)
                    }}
                  >
                    <SelectTrigger className="bg-[#0d0d14] border-border">
                      <SelectValue placeholder="Difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {/* Progress Panel */}
                <AnimatePresence>
                  {course && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0 }}
                      className="p-4 bg-[#0d0d14] rounded-xl border border-border space-y-3"
                    >
                      <div className="flex justify-between text-sm text-gray-400">
                        <span className="flex items-center gap-2">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : failed ? (
                            <XCircle className="w-4 h-4 text-red-400" />
                          ) : (
                            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                          )}
                          Indexing Status
                        </span>
                        <span className="capitalize text-indigo-300">
                          {status}{' '}
                          {!done && !failed
                            ? ` . ${Math.round(progress)}%`
                            : ''}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <p className="text-gray-500 text-xs">
                        {done
                          ? 'Embedding saved. You can open AI Tutor chat.'
                          : failed
                            ? 'Background job failed. Check backend logs /Gemini Key'
                            : 'Chunking PDF → generating embeddings → saving vectors...'}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    type="submit"
                    disabled={uploading || !!course}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />{' '}
                        Uploading...
                      </>
                    ) : (
                      <>Start Ingestion</>
                    )}
                  </Button>
                  {done && course && (
                    <Button
                      type="button"
                      variant={'outline'}
                      className="flex-1 border-indigo-500/40 text-indigo-300"
                      onClick={() => navigate(`/courses/${course._id}/chat`)}
                    >
                      Open AI Tutor <MoveRight />{' '}
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
