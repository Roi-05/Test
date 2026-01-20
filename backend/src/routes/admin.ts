import express from 'express'
import { prisma } from '../lib/prisma'
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth'

const router = express.Router()

// All admin routes require authentication and admin role
router.use(authenticateToken, requireRole(['ADMIN']))

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard data
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 *       403:
 *         description: Forbidden - admin access required
 */
router.get('/dashboard', async (req: AuthRequest, res) => {
  try {
    const [
      totalUsers,
      totalProblems,
      totalSolutions,
      totalComments,
      problemsByStatus,
      recentProblems,
      topTags,
      userGrowth,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.problem.count(),
      prisma.solution.count(),
      prisma.comment.count(),
      prisma.problem.groupBy({
        by: ['status'],
        _count: {
          status: true,
        },
      }),
      prisma.problem.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              username: true,
            },
          },
        },
      }),
      prisma.problem.findMany({
        select: {
          tags: true,
        },
      }).then(problems => {
        const tagCounts: { [key: string]: number } = {}
        problems.forEach(problem => {
          problem.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1
          })
        })
        return Object.entries(tagCounts)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10)
          .map(([tag, count]) => ({ tag, count }))
      }),
      prisma.user.groupBy({
        by: ['createdAt'],
        _count: {
          createdAt: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      }),
    ])

    res.json({
      stats: {
        totalUsers,
        totalProblems,
        totalSolutions,
        totalComments,
      },
      problemsByStatus,
      recentProblems,
      topTags,
      userGrowth,
    })
  } catch (error) {
    console.error('Get dashboard error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users with pagination
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: List of users
 *       403:
 *         description: Forbidden - admin access required
 */
router.get('/users', async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          username: true,
          role: true,
          avatar: true,
          createdAt: true,
          _count: {
            select: {
              problems: true,
              solutions: true,
              comments: true,
            },
          },
        },
      }),
      prisma.user.count(),
    ])

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get users error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/admin/problems:
 *   get:
 *     summary: Get all problems with admin details
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: List of problems
 *       403:
 *         description: Forbidden - admin access required
 */
router.get('/problems', async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    const [problems, total] = await Promise.all([
      prisma.problem.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          _count: {
            select: {
              solutions: true,
              comments: true,
              votes: true,
              flags: true,
            },
          },
        },
      }),
      prisma.problem.count(),
    ])

    res.json({
      problems,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get problems error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/admin/flags:
 *   get:
 *     summary: Get all flags for moderation
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of flags
 *       403:
 *         description: Forbidden - admin access required
 */
router.get('/flags', async (req: AuthRequest, res) => {
  try {
    const flags = await prisma.flag.findMany({
      where: { resolved: false },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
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
    })

    res.json(flags)
  } catch (error) {
    console.error('Get flags error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/admin/flags/{id}/resolve:
 *   post:
 *     summary: Resolve a flag
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Flag ID
 *     responses:
 *       200:
 *         description: Flag resolved successfully
 *       404:
 *         description: Flag not found
 *       403:
 *         description: Forbidden - admin access required
 */
router.post('/flags/:id/resolve', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    const flag = await prisma.flag.update({
      where: { id },
      data: { resolved: true },
    })

    if (!flag) {
      return res.status(404).json({ message: 'Flag not found' })
    }

    res.json({ message: 'Flag resolved successfully' })
  } catch (error) {
    console.error('Resolve flag error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

export default router
