import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { problemsApi, Problem } from '../api/problems'
import { votesApi } from '../api/votes'
import { commentsApi, Comment } from '../api/comments'
import { solutionsApi } from '../api/solutions'
import { MessageCircle, Send } from 'lucide-react'
import VoteWidget from '../components/VoteWidget'

export default function ProblemDetailPage() {
  const { id } = useParams()
  const problemId = id as string
  const [problem, setProblem] = useState<Problem | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [commentText, setCommentText] = useState('')
  const [solutionTitle, setSolutionTitle] = useState('')
  const [solutionDescription, setSolutionDescription] = useState('')
  const [optimisticVotes, setOptimisticVotes] = useState<number>(0)
  const [localComments, setLocalComments] = useState<Comment[]>([])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      if (!problemId) return
      setIsLoading(true)
      setError('')
      try {
        const p = await problemsApi.getById(problemId)
        if (mounted) {
          setProblem(p)
          setOptimisticVotes(p._count?.votes ?? 0)
        }
      } catch (e: any) {
        if (mounted) setError(e?.response?.data?.message || 'Failed to load problem')
      } finally {
        if (mounted) setIsLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [problemId])

  const tags = useMemo(() => {
    if (!problem) return [] as string[]
    return Array.isArray(problem.tags) ? problem.tags : JSON.parse(problem.tags || '[]')
  }, [problem])

  async function handleVote() {
    if (!problem) return
    try {
      setOptimisticVotes((v) => v + 1)
      await votesApi.vote('problem', problem.id, 'upvote')
    } catch {
      setOptimisticVotes((v) => Math.max(0, v - 1))
    }
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault()
    if (!problem || !commentText.trim()) return
    const temp: Comment = {
      id: `temp-${Date.now()}`,
      content: commentText.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: undefined,
      problemId: problem.id,
    }
    setLocalComments((c) => [temp, ...c])
    setCommentText('')
    try {
      const created = await commentsApi.create({ targetType: 'problem', targetId: problem.id, content: temp.content })
      setLocalComments((c) => c.map(it => it.id === temp.id ? created : it))
    } catch {
      setLocalComments((c) => c.filter(it => it.id !== temp.id))
    }
  }

  async function handleProposeSolution(e: FormEvent) {
    e.preventDefault()
    if (!problem) return
    if (!solutionTitle.trim() || !solutionDescription.trim()) return
    try {
      await solutionsApi.create({ problemId: problem.id, title: solutionTitle.trim(), description: solutionDescription.trim() })
      setSolutionTitle('')
      setSolutionDescription('')
      // Could refresh solutions list here when implemented
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to propose solution')
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && <div className="p-3 rounded bg-red-50 text-red-700 text-sm mb-4">{error}</div>}
        {isLoading && <div className="text-secondary-500">Loading...</div>}
        {problem && (
          <div className="space-y-6">
            {/* Header with Reddit-style voting */}
            <div className="card">
              <div className="card-content">
                <div className="flex items-start gap-4">
                  <VoteWidget targetType="problem" targetId={problem.id} initialScore={optimisticVotes} />
                  <div className="flex-1">
                    <h1 className="text-2xl font-semibold text-secondary-900 mb-2">{problem.title}</h1>
                    <p className="text-secondary-700">{problem.description}</p>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {tags.map((t) => (
                          <span key={t} className="px-2 py-1 bg-secondary-100 text-secondary-700 text-xs rounded-full">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs: Overview | Solutions */}
            <Tabs
              overview={
                <div className="space-y-4">
                  {/* Collapsible Comments */}
                  <details className="card" open>
                    <summary className="cursor-pointer list-none">
                      <div className="card-content flex items-center text-secondary-700">
                        <MessageCircle className="w-4 h-4 mr-2" /> Comments ({localComments.length})
                      </div>
                    </summary>
                    <div className="card-content border-t">
                      <form onSubmit={handleAddComment} className="flex items-start space-x-2 mb-4">
                        <textarea
                          className="input flex-1 min-h-[80px]"
                          placeholder="Add a comment"
                          value={commentText}
                          onChange={e => setCommentText(e.target.value)}
                        />
                        <button className="btn btn-primary" type="submit">
                          <Send className="w-4 h-4 mr-2" /> Comment
                        </button>
                      </form>
                      <div className="space-y-4">
                        {localComments.map(c => (
                          <div key={c.id} className="border-b last:border-b-0 pb-3">
                            <div className="text-sm text-secondary-600 mb-1">
                              {new Date(c.createdAt).toLocaleString()}
                            </div>
                            <div className="text-secondary-800">{c.content}</div>
                          </div>
                        ))}
                        {localComments.length === 0 && (
                          <div className="text-secondary-500 text-sm">No comments yet. Be the first to comment.</div>
                        )}
                      </div>
                    </div>
                  </details>
                </div>
              }
              solutions={
                <form onSubmit={handleProposeSolution} className="card">
                  <div className="card-content space-y-3">
                    <div className="text-secondary-800 font-medium">Propose a Solution</div>
                    <input
                      className="input"
                      placeholder="Solution title"
                      value={solutionTitle}
                      onChange={e => setSolutionTitle(e.target.value)}
                      required
                      minLength={5}
                    />
                    <textarea
                      className="input min-h-[120px]"
                      placeholder="Describe your solution"
                      value={solutionDescription}
                      onChange={e => setSolutionDescription(e.target.value)}
                      required
                      minLength={20}
                    />
                    <div className="flex justify-end">
                      <button className="btn btn-primary" type="submit">
                        Propose Solution
                      </button>
                    </div>
                  </div>
                </form>
              }
            />
          </div>
        )}
      </div>
    </div>
  )
}

function Tabs({ overview, solutions }: { overview: React.ReactNode; solutions: React.ReactNode }) {
  const [tab, setTab] = useState<'overview' | 'solutions'>('overview')
  return (
    <div>
      <div className="flex border-b mb-4">
        <button
          className={`px-4 py-2 -mb-px border-b-2 ${tab === 'overview' ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-600'}`}
          onClick={() => setTab('overview')}
        >
          Overview
        </button>
        <button
          className={`px-4 py-2 -mb-px border-b-2 ${tab === 'solutions' ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-600'}`}
          onClick={() => setTab('solutions')}
        >
          Solutions
        </button>
      </div>
      <div>
        {tab === 'overview' ? overview : solutions}
      </div>
    </div>
  )
}
