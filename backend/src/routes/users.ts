import express from 'express'
import { body, validationResult } from 'express-validator'
import { prisma } from '../lib/prisma'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = express.Router()

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile data
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        avatar: true,
        bio: true,
        location: true,
        createdAt: true,
        _count: {
          select: {
            problems: true,
            solutions: true,
            comments: true,
          },
        },
      },
    })

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 20
 *               bio:
 *                 type: string
 *                 maxLength: 500
 *               location:
 *                 type: string
 *                 maxLength: 100
 *               avatar:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.put('/profile', authenticateToken, [
  body('username').optional().isLength({ min: 3, max: 20 }).trim(),
  body('bio').optional().isLength({ max: 500 }).trim(),
  body('location').optional().isLength({ max: 100 }).trim(),
  body('avatar').optional().isString(),
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array(),
      })
    }

    const { username, bio, location, avatar } = req.body
    const updateData: any = {}

    if (username !== undefined) updateData.username = username
    if (bio !== undefined) updateData.bio = bio
    if (location !== undefined) updateData.location = location
    if (avatar !== undefined) updateData.avatar = avatar

    // Check if username is already taken
    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          id: { not: req.user!.id },
        },
      })

      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' })
      }
    }

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        avatar: true,
        bio: true,
        location: true,
        createdAt: true,
      },
    })

    res.json(user)
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/users/activity:
 *   get:
 *     summary: Get user activity
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User activity data
 *       401:
 *         description: Unauthorized
 */
router.get('/activity', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const [problems, solutions, comments] = await Promise.all([
      prisma.problem.findMany({
        where: { authorId: req.user!.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          _count: {
            select: {
              solutions: true,
              comments: true,
              votes: true,
            },
          },
        },
      }),
      prisma.solution.findMany({
        where: { authorId: req.user!.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          problem: {
            select: {
              id: true,
              title: true,
            },
          },
          _count: {
            select: {
              votes: true,
              comments: true,
            },
          },
        },
      }),
      prisma.comment.findMany({
        where: { authorId: req.user!.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          problem: {
            select: {
              id: true,
              title: true,
            },
          },
          solution: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
    ])

    res.json({
      problems,
      solutions,
      comments,
    })
  } catch (error) {
    console.error('Get activity error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

export default router
