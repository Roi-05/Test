import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Clock, MessageCircle, Send } from 'lucide-react'
import { problemsApi, Problem } from '../api/problems'
import LikeButton from '../components/LikeButton'
import SolutionCard from '../components/SolutionCard'
import Modal from '../components/Modal'
import { commentsApi } from '../api/comments'
import { solutionsApi } from '../api/solutions'

type UiProblem = Problem & {
  tags: string[]
  images: string[]
  voteCount?: number
  commentCount?: number
  solutionCount?: number
}

type DetailedProblem = UiProblem & {
  comments: Array<{
    id: string
    content: string
    createdAt: string
    author?: { id: string; username: string; avatar?: string | null }
  }>
  solutions: Array<{
    id: string
    title: string
    description: string
    createdAt: string
    author?: { id: string; username: string; avatar?: string | null }
    _count?: { votes: number; comments: number }
  }>
}

export default function ProblemsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [problems, setProblems] = useState<UiProblem[]>([])
  const [detailsById, setDetailsById] = useState<Record<string, DetailedProblem | undefined>>({})
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({})
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({})
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [solutionDrafts, setSolutionDrafts] = useState<Record<string, { title: string; description: string }>>({})
  const [modalForProblem, setModalForProblem] = useState<string>('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setIsLoading(true)
      setError('')
      try {
        const { problems: list } = await problemsApi.list({ limit: 50 })
        const mapped: UiProblem[] = list.map((p) => ({
          ...p,
          tags: Array.isArray(p.tags) ? p.tags : JSON.parse(p.tags || '[]'),
          images: Array.isArray(p.images) ? p.images : JSON.parse(p.images || '[]'),
          voteCount: p._count?.votes,
          commentCount: p._count?.comments,
          solutionCount: p._count?.solutions,
        }))
        if (mounted) setProblems(mapped)
      } catch (e: any) {
        if (mounted) setError(e?.response?.data?.message || 'Failed to load problems')
      } finally {
        if (mounted) setIsLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  const filteredProblems = useMemo(() => {
    return problems.filter(problem => {
      const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           problem.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTag = !selectedTag || problem.tags.includes(selectedTag)
      const matchesStatus = !statusFilter || problem.status === statusFilter
      return matchesSearch && matchesTag && matchesStatus
    })
  }, [problems, searchQuery, selectedTag, statusFilter])

  const allTags = useMemo(() => Array.from(new Set(problems.flatMap(p => p.tags))), [problems])

  async function ensureDetails(id: string) {
    if (detailsById[id]) return
    try {
      const p = await problemsApi.getById(id)
      const mapped: DetailedProblem = {
        ...(p as any),
        tags: Array.isArray((p as any).tags) ? (p as any).tags : JSON.parse((p as any).tags || '[]'),
        images: Array.isArray((p as any).images) ? (p as any).images : JSON.parse((p as any).images || '[]'),
      }
      setDetailsById(prev => ({ ...prev, [id]: mapped }))
    } catch (e: any) {
      // surface error minimally
      setError(e?.response?.data?.message || 'Failed to load details')
    }
  }

  async function toggleComments(problemId: string) {
    const next = !openComments[problemId]
    setOpenComments(prev => ({ ...prev, [problemId]: next }))
    // close solutions if opening comments
    if (next) setOpenSolutions(prev => ({ ...prev, [problemId]: false }))
    if (next) await ensureDetails(problemId)
  }

  async function toggleSolutions(problemId: string) {
    const next = !openSolutions[problemId]
    setOpenSolutions(prev => ({ ...prev, [problemId]: next }))
    // close comments if opening solutions
    if (next) setOpenComments(prev => ({ ...prev, [problemId]: false }))
    if (next) await ensureDetails(problemId)
  }

  async function submitComment(problemId: string) {
    const text = (commentDrafts[problemId] || '').trim()
    if (!text) return
    // optimistic add
    const temp = {
      id: `temp-${Date.now()}`,
      content: text,
      createdAt: new Date().toISOString(),
      author: undefined,
    }
    setDetailsById(prev => {
      const d = prev[problemId]
      if (!d) return prev
      return { ...prev, [problemId]: { ...d, comments: [temp as any, ...d.comments] } }
    })
    setCommentDrafts(prev => ({ ...prev, [problemId]: '' }))
    try {
      const created = await commentsApi.create({ targetType: 'problem', targetId: problemId, content: text })
      setDetailsById(prev => {
        const d = prev[problemId]
        if (!d) return prev
        return {
          ...prev,
          [problemId]: {
            ...d,
            comments: d.comments.map(c => (c.id === temp.id ? (created as any) : c)),
          },
        }
      })
    } catch {
      // revert
      setDetailsById(prev => {
        const d = prev[problemId]
        if (!d) return prev
        return { ...prev, [problemId]: { ...d, comments: d.comments.filter(c => c.id !== temp.id) } }
      })
    }
  }

  async function submitSolution(problemId: string) {
    const draft = solutionDrafts[problemId] || { title: '', description: '' }
    const title = draft.title.trim()
    const description = draft.description.trim()
    if (!title || !description) return
    try {
      const created = await solutionsApi.create({ problemId, title, description })
      setDetailsById(prev => {
        const d = prev[problemId]
        if (!d) return prev
        const withCount = { ...(created as any), _count: { votes: 0, comments: 0 } }
        return { ...prev, [problemId]: { ...d, solutions: [withCount, ...d.solutions] } }
      })
      setSolutionDrafts(prev => ({ ...prev, [problemId]: { title: '', description: '' } }))
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to propose solution')
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-gray-100 mb-4">Community Problems</h1>
          <p className="text-secondary-600 dark:text-gray-300">
            Browse and help solve problems in your community
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 dark:text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search problems..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
            
            <div>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="input"
              >
                <option value="">All Tags</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>
                    {tag.charAt(0).toUpperCase() + tag.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input"
              >
                <option value="">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Problems List */}
        {error && (
          <div className="p-3 rounded bg-red-50 text-red-700 text-sm mb-4 dark:bg-red-900/20 dark:text-red-400">{error}</div>
        )}
        {isLoading && (
          <div className="text-secondary-500 dark:text-gray-400">Loading...</div>
        )}
        <div className="space-y-6">
          {filteredProblems.map((problem) => (
            <div key={problem.id} className="card">
              <div className="card-content">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-1">
                    <div className="text-xl font-semibold text-secondary-900 dark:text-gray-100">
                      {problem.title}
                    </div>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-secondary-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{problem.location}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(problem.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      problem.status === 'OPEN' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                      problem.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300' :
                      problem.status === 'RESOLVED' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                      {problem.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <p className="text-secondary-600 dark:text-gray-300 mb-4 line-clamp-2">
                  {problem.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {problem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-secondary-100 text-secondary-700 text-xs rounded-full dark:bg-gray-800 dark:text-gray-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-6 text-sm text-secondary-500 dark:text-gray-400">
                    <LikeButton targetType="problem" targetId={problem.id} initialCount={problem.voteCount ?? 0} />
                    <button className="flex items-center space-x-1 px-2 py-1 rounded hover:bg-secondary-100 hover:text-secondary-700 dark:hover:bg-gray-800 dark:hover:text-gray-300" onClick={() => toggleComments(problem.id)}>
                      <MessageCircle className="w-4 h-4" />
                      <span>{problem.commentCount ?? 0} comments</span>
                    </button>
                    <button className="px-2 py-1 rounded hover:bg-secondary-100 hover:text-secondary-700 dark:hover:bg-gray-800 dark:hover:text-gray-300" onClick={() => toggleSolutions(problem.id)}>
                      {problem.solutionCount ?? 0} solutions
                    </button>
                    <button className="px-2 py-1 rounded bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100 dark:bg-primary-900/20 dark:text-primary-300 dark:border-primary-900/30 dark:hover:bg-primary-900/30" onClick={() => setModalForProblem(problem.id)}>
                      Propose Solution
                    </button>
                  </div>
                  <div className="text-sm text-secondary-500 dark:text-gray-400">
                    by {problem.author?.username ?? 'unknown'}
                  </div>
                </div>

                {/* Comments section */}
                {openComments[problem.id] && (
                  <div className="mt-4 border-t border-gray-200 dark:border-gray-800 pt-4">
                    <div className="text-secondary-800 dark:text-gray-100 font-medium mb-3">Comments</div>
                    <div className="space-y-4 mb-4">
                      {(detailsById[problem.id]?.comments || []).map((c) => (
                        <div key={c.id} className="border-b border-gray-200 dark:border-gray-800 last:border-b-0 pb-3">
                          <div className="text-sm text-secondary-600 dark:text-gray-400 mb-1">
                            {c.author?.username ?? 'anonymous'} · {new Date(c.createdAt).toLocaleString()}
                          </div>
                          <div className="text-secondary-800 dark:text-gray-100">{c.content}</div>
                        </div>
                      ))}
                      {(!detailsById[problem.id]?.comments || detailsById[problem.id]?.comments.length === 0) && (
                        <div className="text-secondary-500 dark:text-gray-400 text-sm">No comments yet.</div>
                      )}
                    </div>
                    <div className="flex items-start space-x-2">
                      <textarea
                        className="input flex-1 min-h-[80px]"
                        placeholder="Add a comment"
                        value={commentDrafts[problem.id] || ''}
                        onChange={e => setCommentDrafts(prev => ({ ...prev, [problem.id]: e.target.value }))}
                      />
                      <button className="btn btn-primary" onClick={() => submitComment(problem.id)}>
                        <Send className="w-4 h-4 mr-2" /> Comment
                      </button>
                    </div>
                  </div>
                )}

                {/* Solutions section */}
                {openSolutions[problem.id] && (
                  <div className="mt-6 border-t border-gray-200 dark:border-gray-800 pt-4">
                    <div className="text-secondary-800 dark:text-gray-100 font-medium mb-3">Solutions</div>
                    <div className="space-y-4 mb-6">
                      {(detailsById[problem.id]?.solutions || []).map((s) => (
                        <SolutionCard
                          key={s.id}
                          id={s.id}
                          title={s.title}
                          description={s.description}
                          createdAt={s.createdAt}
                          author={s.author}
                          voteCount={s._count?.votes ?? 0}
                          commentCount={s._count?.comments ?? 0}
                        />
                      ))}
                      {(!detailsById[problem.id]?.solutions || detailsById[problem.id]?.solutions.length === 0) && (
                        <div className="text-secondary-500 dark:text-gray-400 text-sm">No solutions proposed yet.</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Propose Solution Modal */}
                <Modal
                  open={modalForProblem === problem.id}
                  title="Propose a Solution"
                  onClose={() => setModalForProblem('')}
                  footer={
                    <>
                      <button className="btn" onClick={() => setModalForProblem('')}>Cancel</button>
                      <button className="btn btn-primary" onClick={() => { submitSolution(problem.id); setModalForProblem('') }}>Submit</button>
                    </>
                  }
                >
                  <div className="space-y-3">
                    <input
                      className="input"
                      placeholder="Solution title"
                      value={(solutionDrafts[problem.id]?.title) || ''}
                      onChange={e => setSolutionDrafts(prev => ({ ...prev, [problem.id]: { ...(prev[problem.id] || { title: '', description: '' }), title: e.target.value } }))}
                    />
                    <textarea
                      className="input min-h-[140px]"
                      placeholder="Describe your solution"
                      value={(solutionDrafts[problem.id]?.description) || ''}
                      onChange={e => setSolutionDrafts(prev => ({ ...prev, [problem.id]: { ...(prev[problem.id] || { title: '', description: '' }), description: e.target.value } }))}
                    />
                  </div>
                </Modal>
              </div>
            </div>
          ))}
        </div>

        {!isLoading && filteredProblems.length === 0 && (
          <div className="text-center py-12">
            <div className="text-secondary-500 text-lg mb-4">
              No problems found matching your criteria
            </div>
            <Link
              to="/problems/create"
              className="btn btn-primary"
            >
              Report the First Problem
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
