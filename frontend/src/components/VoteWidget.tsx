import { useState } from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { votesApi, VoteType } from '../api/votes'

type Props = {
  targetType: 'problem' | 'solution'
  targetId: string
  initialScore?: number
}

export default function VoteWidget({ targetType, targetId, initialScore = 0 }: Props) {
  const [score, setScore] = useState<number>(initialScore)
  const [myVote, setMyVote] = useState<VoteType | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  async function handleVote(next: VoteType) {
    if (isLoading) return
    setIsLoading(true)
    const previousVote = myVote
    const previousScore = score

    let delta = 0
    if (previousVote === next) {
      // toggling off
      delta = next === 'upvote' ? -1 : 1
      setMyVote(null)
      setScore(previousScore + delta)
      try {
        await votesApi.remove(targetType, targetId)
      } catch {
        setMyVote(previousVote)
        setScore(previousScore)
      } finally {
        setIsLoading(false)
      }
      return
    }

    // switching or setting a vote
    if (previousVote === null) {
      delta = next === 'upvote' ? 1 : -1
    } else {
      // switch from up to down or vice versa
      delta = next === 'upvote' ? 2 : -2
    }

    setMyVote(next)
    setScore(previousScore + delta)
    try {
      await votesApi.vote(targetType, targetId, next)
    } catch {
      setMyVote(previousVote)
      setScore(previousScore)
    } finally {
      setIsLoading(false)
    }
  }

  const upActive = myVote === 'upvote'
  const downActive = myVote === 'downvote'

  return (
    <div className="flex flex-col items-center w-10 select-none">
      <button
        aria-label="upvote"
        className={`p-1 rounded hover:bg-secondary-100 ${upActive ? 'text-primary-600' : 'text-secondary-500'}`}
        onClick={() => handleVote('upvote')}
      >
        <ChevronUp className="w-5 h-5" />
      </button>
      <div className="text-sm font-semibold text-secondary-800">{score}</div>
      <button
        aria-label="downvote"
        className={`p-1 rounded hover:bg-secondary-100 ${downActive ? 'text-red-600' : 'text-secondary-500'}`}
        onClick={() => handleVote('downvote')}
      >
        <ChevronDown className="w-5 h-5" />
      </button>
    </div>
  )
}


