import express from 'express'
import { body, validationResult } from 'express-validator'
import { prisma } from '../lib/prisma'
import { notify } from '../lib/notify'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = express.Router()

// Create a comment on a problem or solution
router.post('/', authenticateToken, [
  body('targetType').isIn(['problem', 'solution']),
  body('targetId').isString().notEmpty(),
  body('content').isLength({ min: 1, max: 2000 }).trim(),
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() })
    }

    const { targetType, targetId, content } = req.body as { targetType: 'problem' | 'solution', targetId: string, content: string }

    if (targetType === 'problem') {
      const exists = await prisma.problem.findUnique({ where: { id: targetId } })
      if (!exists) return res.status(404).json({ message: 'Problem not found' })
    } else {
      const exists = await prisma.solution.findUnique({ where: { id: targetId } })
      if (!exists) return res.status(404).json({ message: 'Solution not found' })
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        problemId: targetType === 'problem' ? targetId : undefined,
        solutionId: targetType === 'solution' ? targetId : undefined,
        authorId: req.user!.id,
      },
      include: {
        author: {
          select: { id: true, username: true, avatar: true },
        },
      },
    })

    // Create notification to the owner of the target (if not self)
    try {
      if (targetType === 'problem') {
        const problem = await prisma.problem.findUnique({ where: { id: targetId } })
        if (problem && problem.authorId !== req.user!.id) {
          await prisma.notification.create({
            data: {
              title: 'New comment on your problem',
              message: `${comment.author.username} commented on "${problem.title}"`,
              type: 'comment_created',
              userId: problem.authorId,
            },
          })
        }
      } else {
        const solution = await prisma.solution.findUnique({
          where: { id: targetId },
          include: { problem: true },
        })
        if (solution && solution.authorId !== req.user!.id) {
          await prisma.notification.create({
            data: {
              title: 'New comment on your solution',
              message: `${comment.author.username} commented on your solution for "${solution.problem.title}"`,
              type: 'comment_created',
              userId: solution.authorId,
            },
          })
        }
      }
    } catch (e) {
      // non-blocking
      console.warn('Notification (comment) failed:', e)
    }

    try {
      if (targetType === 'problem') {
        const problem = await prisma.problem.findUnique({ where: { id: targetId } })
        if (problem) notify(problem.authorId, { type: 'comment_created', targetType, targetId, by: comment.author.username })
      } else {
        const solution = await prisma.solution.findUnique({ where: { id: targetId } })
        if (solution) notify(solution.authorId, { type: 'comment_created', targetType, targetId, by: comment.author.username })
      }
    } catch {}

    res.status(201).json(comment)
  } catch (error) {
    console.error('Create comment error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Delete a comment
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const existing = await prisma.comment.findUnique({ where: { id } })
    if (!existing) return res.status(404).json({ message: 'Comment not found' })

    if (existing.authorId !== req.user!.id) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' })
    }

    await prisma.comment.delete({ where: { id } })
    res.json({ message: 'Comment deleted' })
  } catch (error) {
    console.error('Delete comment error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

export default router


