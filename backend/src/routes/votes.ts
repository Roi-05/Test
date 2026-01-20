import express from 'express'
import { body, validationResult, query } from 'express-validator'
import { prisma } from '../lib/prisma'
import { notify } from '../lib/notify'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = express.Router()

// Get current user's vote for a target
router.get('/', authenticateToken, [
  query('targetType').isIn(['problem', 'solution']),
  query('targetId').isString().notEmpty(),
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() })
    }

    const { targetType, targetId } = req.query as { targetType: 'problem' | 'solution', targetId: string }

    const vote = await prisma.vote.findFirst({
      where: {
        userId: req.user!.id,
        problemId: targetType === 'problem' ? String(targetId) : undefined,
        solutionId: targetType === 'solution' ? String(targetId) : undefined,
      },
    })

    if (!vote) {
      return res.json({ exists: false })
    }

    res.json({ exists: true, type: vote.type })
  } catch (error) {
    console.error('Get vote error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Create or update a vote
router.post('/', authenticateToken, [
  body('targetType').isIn(['problem', 'solution']),
  body('targetId').isString().notEmpty(),
  body('type').isIn(['upvote', 'downvote']),
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() })
    }

    const { targetType, targetId, type } = req.body as { targetType: 'problem' | 'solution', targetId: string, type: 'upvote' | 'downvote' }

    // Ensure target exists
    if (targetType === 'problem') {
      const exists = await prisma.problem.findUnique({ where: { id: targetId } })
      if (!exists) return res.status(404).json({ message: 'Problem not found' })
    } else {
      const exists = await prisma.solution.findUnique({ where: { id: targetId } })
      if (!exists) return res.status(404).json({ message: 'Solution not found' })
    }

    // Unique constraints on (userId, problemId) and (userId, solutionId)
    const data = {
      type,
      userId: req.user!.id,
      problemId: targetType === 'problem' ? targetId : undefined,
      solutionId: targetType === 'solution' ? targetId : undefined,
    }

    // Upsert-like behavior: try to find existing vote and update, otherwise create
    const existing = await prisma.vote.findFirst({
      where: {
        userId: req.user!.id,
        problemId: targetType === 'problem' ? targetId : undefined,
        solutionId: targetType === 'solution' ? targetId : undefined,
      },
    })

    let vote
    if (existing) {
      vote = await prisma.vote.update({ where: { id: existing.id }, data: { type } })
    } else {
      vote = await prisma.vote.create({ data })
    }

    // Create notification to the owner of the target (if not self and only on upvote)
    try {
      if (type === 'upvote') {
        if (targetType === 'problem') {
          const problem = await prisma.problem.findUnique({ where: { id: targetId } })
          if (problem && problem.authorId !== req.user!.id) {
            await prisma.notification.create({
              data: {
                title: 'Your problem received a vote',
                message: 'Someone upvoted your problem',
                type: 'vote_received',
                userId: problem.authorId,
              },
            })
            notify(problem.authorId, { type: 'vote_received', targetType, targetId })
          }
        } else {
          const solution = await prisma.solution.findUnique({ where: { id: targetId }, include: { problem: true } })
          if (solution && solution.authorId !== req.user!.id) {
            await prisma.notification.create({
              data: {
                title: 'Your solution received a vote',
                message: `Your solution on "${solution.problem.title}" was upvoted`,
                type: 'vote_received',
                userId: solution.authorId,
              },
            })
            notify(solution.authorId, { type: 'vote_received', targetType, targetId })
          }
        }
      }
    } catch (e) {
      // non-blocking
      console.warn('Notification (vote) failed:', e)
    }

    res.json(vote)
  } catch (error) {
    console.error('Vote error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Remove a vote
router.delete('/', authenticateToken, [
  body('targetType').isIn(['problem', 'solution']),
  body('targetId').isString().notEmpty(),
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() })
    }

    const { targetType, targetId } = req.body as { targetType: 'problem' | 'solution', targetId: string }

    const existing = await prisma.vote.findFirst({
      where: {
        userId: req.user!.id,
        problemId: targetType === 'problem' ? targetId : undefined,
        solutionId: targetType === 'solution' ? targetId : undefined,
      },
    })

    if (!existing) return res.status(404).json({ message: 'Vote not found' })

    await prisma.vote.delete({ where: { id: existing.id } })
    res.json({ message: 'Vote removed' })
  } catch (error) {
    console.error('Delete vote error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

export default router


