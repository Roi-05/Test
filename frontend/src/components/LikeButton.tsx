import { useEffect, useState } from 'react'
import { ThumbsUp } from 'lucide-react'
import { votesApi } from '../api/votes'

type Props = {
  targetType: 'problem' | 'solution'
  targetId: string
  initialCount?: number
}

export default function LikeButton({ targetType, targetId, initialCount = 0 }: Props) {
  const [count, setCount] = useState<number>(initialCount)
  const [liked, setLiked] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await votesApi.get(targetType, targetId)
        if (!mounted) return
        if (res.exists && res.type === 'upvote') {
          setLiked(true)
        } else {
          setLiked(false)
        }
      } catch {
        // ignore
      }
    })()
    return () => { mounted = false }
  }, [targetType, targetId])

  async function toggleLike() {
    if (isLoading) return
    setIsLoading(true)
    const prevLiked = liked
    const prevCount = count
    try {
      if (!liked) {
        setLiked(true)
        setCount(prev => prev + 1)
        await votesApi.vote(targetType, targetId, 'upvote')
      } else {
        setLiked(false)
        setCount(prev => Math.max(0, prev - 1))
        await votesApi.remove(targetType, targetId)
      }
    } catch (e) {
      setLiked(prevLiked)
      setCount(prevCount)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={toggleLike}
      disabled={isLoading}
      className={`inline-flex items-center px-2 py-1 rounded-md border transition-colors ${
        liked ? 'bg-primary-50 text-primary-700 border-primary-200' : 'bg-white text-secondary-700 border-secondary-200'
      } ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-secondary-50 hover:border-secondary-300'}`}
      aria-pressed={liked}
    >
      <ThumbsUp className={`w-4 h-4 mr-1 ${liked ? 'fill-current' : ''}`} />
      <span className="text-sm font-medium">{count}</span>
    </button>
  )
}


