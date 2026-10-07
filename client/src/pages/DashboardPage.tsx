import { useUserStore } from '../store/user.store'
import { Link } from 'react-router'
import { useEffect, useMemo, useState } from 'react'
import { getMyCourses, type Course } from '@/lib/api/course.api'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import {
  BookOpen,
  Flame,
  Loader2,
  MessageSquare,
  Plus,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { motion } from 'motion/react'
function greetingName(name?: string) {
  const first = name?.trim().split(/\s+/)[0]
  return first || 'there'
}

function timeGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  const { mongoUser } = useUserStore()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await getMyCourses()
        setCourses(res.data || [])
      } catch (e: any) {
        toast.error(e?.response?.data?.message || 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    })()
  }, [])
  const stats = useMemo(() => {
    const total = courses.length
    const ready = courses.filter(
      (c) => c.isProcessed || c.processingStatus === 'completed'
    ).length
    const indexing = courses.filter(
      (c) =>
        c.processingStatus === 'pending' || c.processingStatus === 'processing'
    ).length
    const failed = courses.filter((c) => c.processingStatus === 'failed').length

    const recent = [...courses]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      )
      .slice(0, 5)
    const lastReady = courses.find(
      (c) => c.isProcessed || c.processingStatus === 'completed'
    )
    return { total, ready, indexing, failed, recent, lastReady }
  }, [courses])
  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border bg-[#13131a] px-6 flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-white font-semibold text-lg">
            {timeGreeting()}, {greetingName(mongoUser?.name)}! 👋
          </h1>
          <p className="text-xs text-muted-foreground hidden sm:block">
            Upload PDFs · Ask RAG tutor · Track your learning
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="border-yellow-500/30 bg-yellow-500/10 text-yellow-400 hidden sm:flex"
          >
            <Flame className="w-3 h-3 mr-1" />
            Keep going
          </Badge>
          <Link to="/courses/upload">
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
              <Plus className="w-4 h-4 mr-1" /> Upload
            </Button>
          </Link>
        </div>
      </header>
      <div className="p-6 space-y-6 max-w-6xl">
        {loading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading dashboard...
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Total Courses',
                  value: stats.total,
                  icon: BookOpen,
                },
                {
                  label: 'Ready for Tutor',
                  value: stats.ready,
                  icon: MessageSquare,
                },
                {
                  label: 'Indexing',
                  value: stats.indexing,
                  icon: Sparkles,
                },
                {
                  label: 'Failed',
                  value: stats.failed,
                  icon: Upload,
                },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="bg-card border-border">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-muted-foreground text-xs">
                          {s.label}
                        </p>
                        <s.icon className="w-4 h-4 text-indigo-400" />
                      </div>
                      <p className="text-white text-2xl font-bold">{s.value}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            {/* Profile strip + quick actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="bg-card border-border lg:col-span-1">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base flex items-center gap-2">
                    <UserRound className="w-4 h-4 text-indigo-400" />
                    Your preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <span className="text-gray-500">Role:</span>{' '}
                    <span className="text-white capitalize">
                      {mongoUser?.role}
                    </span>
                  </p>
                  <p>
                    <span className="text-gray-500">Language:</span>{' '}
                    <span className="text-white capitalize">
                      {mongoUser?.preferredLanguage}
                    </span>
                  </p>
                  <p>
                    <span className="text-gray-500">AI tone:</span>{' '}
                    <span className="text-white capitalize">
                      {mongoUser?.aiTone}
                    </span>
                  </p>
                  <p>
                    <span className="text-gray-500">Level:</span>{' '}
                    <span className="text-white capitalize">
                      {mongoUser?.skillLevel}
                    </span>
                  </p>
                  {mongoUser?.role === 'admin' && (
                    <Button variant="outline" size="sm" className="mt-2 w-full">
                      <Link to="/admin">Open Admin Panel</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-card border-border lg:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">
                    Quick actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 h-auto py-4 flex-col gap-1">
                    <Link
                      to="/courses/upload"
                      className="flex flex-col items-center justify-center"
                    >
                      <Upload className="w-5 h-5" />
                      <span>Upload PDF</span>
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-border h-auto py-4 flex-col gap-1"
                  >
                    <Link
                      to="/courses"
                      className="flex flex-col items-center justify-center"
                    >
                      <BookOpen className="w-5 h-5 text-indigo-400" />
                      <span>My Courses</span>
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-border h-auto py-4 flex-col gap-1"
                    disabled={!stats.lastReady}
                  >
                    <Link
                      className="flex flex-col items-center justify-center"
                      to={
                        stats.lastReady
                          ? `/courses/${stats.lastReady._id}/chat`
                          : '/courses/upload'
                      }
                    >
                      <MessageSquare className="w-5 h-5 text-indigo-400" />
                      <span>
                        {stats.lastReady
                          ? 'Continue Tutor'
                          : 'Need a course first'}
                      </span>
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Recent courses */}
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-white text-base">
                  Recent courses
                </CardTitle>
                <Button variant="ghost" size="sm" className="text-indigo-400">
                  <Link to="/courses">View all</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {stats.recent.length === 0 ? (
                  <div className="text-sm text-muted-foreground py-6 text-center border border-dashed border-border rounded-xl">
                    No courses yet.{' '}
                    <Link
                      to="/courses/upload"
                      className="text-indigo-400 hover:underline"
                    >
                      Upload your first PDF
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {stats.recent.map((c) => (
                      <div
                        key={c._id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="text-white text-sm font-medium truncate">
                            {c.title}
                          </p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {c.difficulty}
                            {c.createdAt
                              ? ` · ${new Date(c.createdAt).toLocaleDateString()}`
                              : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant="outline"
                            className={
                              c.isProcessed ||
                              c.processingStatus === 'completed'
                                ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                                : c.processingStatus === 'failed'
                                  ? 'border-red-500/30 text-red-400 bg-red-500/10'
                                  : 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                            }
                          >
                            {c.processingStatus}
                          </Badge>
                          {(c.isProcessed ||
                            c.processingStatus === 'completed') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-border"
                            >
                              <Link to={`/courses/${c._id}/chat`}>Chat</Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Placeholders for future features */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="bg-card border-border opacity-90">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">
                    Consistency heatmap
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Coming next — daily activity tracking after tests & practice
                    sessions.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border opacity-90">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">
                    Skills matrix
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Coming next — weak/strong topics from adaptive tests.
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
