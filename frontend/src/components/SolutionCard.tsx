import LikeButton from './LikeButton'

type Author = { id: string; username: string; avatar?: string | null }

type Props = {
  id: string
  title: string
  description: string
  createdAt: string
  author?: Author
  voteCount?: number
  commentCount?: number
}

export default function SolutionCard({ id, title, description, createdAt, author, voteCount = 0, commentCount = 0 }: Props) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="p-4 md:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">Solution</span>
              <span className="text-xs text-secondary-500 dark:text-gray-400">{new Date(createdAt).toLocaleDateString()}</span>
            </div>
            <div className="text-secondary-900 dark:text-gray-100 font-medium truncate mb-1">{title}</div>
            <div className="text-secondary-700 dark:text-gray-300 whitespace-pre-wrap">{description}</div>
            <div className="mt-3 text-xs text-secondary-500 dark:text-gray-400">by {author?.username ?? 'unknown'}</div>
          </div>
          <LikeButton targetType="solution" targetId={id} initialCount={voteCount} />
        </div>
        <div className="mt-4 flex items-center gap-4 text-sm text-secondary-600 dark:text-gray-400">
          <div className="inline-flex items-center gap-1">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a4 4 0 0 1-4 4H7l-4 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/></svg>
            <span>{commentCount}</span>
          </div>
        </div>
      </div>
    </div>
  )
}


