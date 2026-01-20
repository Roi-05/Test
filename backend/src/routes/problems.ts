import express from 'express'
import { body, query, validationResult } from 'express-validator'
import { prisma } from '../lib/prisma'
import { stringifyJsonArray, withParsedArrays } from '../utils/serialization'
import { authenticateToken, AuthRequest, requireRole } from '../middleware/auth'

const router = express.Router()

/**
 * @swagger
 * /api/problems:
 *   get:
 *     summary: Get all problems with filtering and pagination
 *     tags: [Problems]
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
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [OPEN, IN_PROGRESS, RESOLVED, CLOSED]
 *         description: Filter by status
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *         description: Filter by tag
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *         description: Filter by location
 *     responses:
 *       200:
 *         description: List of problems
 */
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isString(),
  query('status').optional().isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']),
  query('tag').optional().isString(),
  query('location').optional().isString(),
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array(),
      })
    }

    const {
      page = 1,
      limit = 20,
      search,
      status,
      tag,
      location,
    } = req.query

    const skip = (Number(page) - 1) * Number(limit)

    // Build where clause
    const where: any = {}

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ]
    }

    if (status) {
      where.status = status
    }

    if (tag) {
      where.tags = { has: tag }
    }

    if (location) {
      where.location = { contains: location as string, mode: 'insensitive' }
    }

    const [problemsRaw, total] = await Promise.all([
      prisma.problem.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              solutions: true,
              comments: true,
              votes: true,
            },
          },
        },
      }),
      prisma.problem.count({ where }),
    ])

    const problems = problemsRaw.map(p => withParsedArrays(p))

    res.json({
      problems,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    })
  } catch (error) {
    console.error('Get problems error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/problems/{id}:
 *   get:
 *     summary: Get problem by ID
 *     tags: [Problems]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Problem ID
 *     responses:
 *       200:
 *         description: Problem details
 *       404:
 *         description: Problem not found
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const problemRaw = await prisma.problem.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        solutions: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
            _count: {
              select: {
                votes: true,
                comments: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: {
            votes: true,
            solutions: true,
            comments: true,
          },
        },
      },
    })

    if (!problemRaw) {
      return res.status(404).json({ message: 'Problem not found' })
    }

    const problem = withParsedArrays(problemRaw)
    res.json(problem)
  } catch (error) {
    console.error('Get problem error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/problems:
 *   post:
 *     summary: Create a new problem
 *     tags: [Problems]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 200
 *               description:
 *                 type: string
 *                 minLength: 20
 *               location:
 *                 type: string
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Problem created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticateToken, [
  body('title').isLength({ min: 5, max: 200 }).trim(),
  body('description').isLength({ min: 20 }).trim(),
  body('location').optional().isString().trim(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('tags').optional(),
  body('images').optional(),
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array(),
      })
    }

    const {
      title,
      description,
      location,
      latitude,
      longitude,
      tags = [],
      images = [],
    } = req.body

    const problem = await prisma.problem.create({
      data: {
        title,
        description,
        location,
        latitude,
        longitude,
        tags: stringifyJsonArray(tags),
        images: stringifyJsonArray(images),
        authorId: req.user!.id,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            solutions: true,
            comments: true,
            votes: true,
          },
        },
      },
    })

    res.status(201).json(withParsedArrays(problem))
  } catch (error) {
    console.error('Create problem error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/problems/{id}:
 *   put:
 *     summary: Update problem
 *     tags: [Problems]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Problem ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 200
 *               description:
 *                 type: string
 *                 minLength: 20
 *               status:
 *                 type: string
 *                 enum: [OPEN, IN_PROGRESS, RESOLVED, CLOSED]
 *               location:
 *                 type: string
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Problem updated successfully
 *       403:
 *         description: Forbidden - not the author or admin
 *       404:
 *         description: Problem not found
 */
router.put('/:id', authenticateToken, [
  body('title').optional().isLength({ min: 5, max: 200 }).trim(),
  body('description').optional().isLength({ min: 20 }).trim(),
  body('status').optional().isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']),
  body('location').optional().isString().trim(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('tags').optional(),
  body('images').optional(),
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array(),
      })
    }

    const { id } = req.params
    const updateData = { ...req.body }

    if (updateData.tags !== undefined) {
      updateData.tags = stringifyJsonArray(updateData.tags)
    }
    if (updateData.images !== undefined) {
      updateData.images = stringifyJsonArray(updateData.images)
    }

    // Check if problem exists and user has permission
    const existingProblem = await prisma.problem.findUnique({
      where: { id },
    })

    if (!existingProblem) {
      return res.status(404).json({ message: 'Problem not found' })
    }

    // Check if user is the author or admin
    if (existingProblem.authorId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to update this problem' })
    }

    const problemRaw = await prisma.problem.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            solutions: true,
            comments: true,
            votes: true,
          },
        },
      },
    })

    res.json(withParsedArrays(problemRaw))
  } catch (error) {
    console.error('Update problem error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/problems/{id}:
 *   delete:
 *     summary: Delete problem
 *     tags: [Problems]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Problem ID
 *     responses:
 *       200:
 *         description: Problem deleted successfully
 *       403:
 *         description: Forbidden - not the author or admin
 *       404:
 *         description: Problem not found
 */
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    // Check if problem exists and user has permission
    const existingProblem = await prisma.problem.findUnique({
      where: { id },
    })

    if (!existingProblem) {
      return res.status(404).json({ message: 'Problem not found' })
    }

    // Check if user is the author or admin
    if (existingProblem.authorId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized to delete this problem' })
    }

    await prisma.problem.delete({
      where: { id },
    })

    res.json({ message: 'Problem deleted successfully' })
  } catch (error) {
    console.error('Delete problem error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

export default router
