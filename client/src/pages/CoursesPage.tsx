import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getMyCourses, type Course } from '@/lib/api/course.api'
import { BookOpen, Loader2, MessageSquare, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { motion } from 'motion/react'
import { Badge } from '@/components/ui/badge'

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await getMyCourses()
        setCourses(res.data || [])
      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Failed to load courses')
      } finally {
        setLoading(false)
      }
    })()
  }, [])
  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-[#13131a] px-6 flex items-center justify-between">
        <h1 className="text-white font-semibold text-lg">My Courses</h1>
        <Link to="/courses/upload" className="flex items-center ">
          <Button className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4" />
            Upload PDF
          </Button>
        </Link>
      </header>
      <div className="p-6">
        {loading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading courses...
          </div>
        ) : courses.length === 0 ? (
          <Card className="bg-card border-border max-w-lg">
            <CardHeader>
              <CardTitle className="text-white">No courses yet</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4">
                Upload a PDF textbook to create your first RAG course.
              </p>
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <Link to="/courses/upload">Upload Textbook</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {courses.map((c, i) => (
              <motion.div
                key={c._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="bg-card border-border hover:border-indigo-500/40 transition">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-white text-base flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-400" />
                        {c.title}
                      </CardTitle>
                      <Badge
                        variant="outline"
                        className={
                          c.processingStatus === 'completed' || c.isProcessed
                            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                            : c.processingStatus === 'failed'
                              ? 'border-red-500/30 text-red-400 bg-red-500/10'
                              : 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                        }
                      >
                        {c.processingStatus}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-muted-foreground capitalize">
                      Difficulty: {c.difficulty}
                    </p>
                    {(c.isProcessed || c.processingStatus === 'completed') && (
                      <Link
                        className="flex items-center justify-center "
                        to={`/courses/${c._id}/chat`}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full border-border h-10"
                        >
                          <MessageSquare className="w-4 h-4 mr-2" /> Open AI
                          Tutor
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
