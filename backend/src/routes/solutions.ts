import express from 'express'
import { body, validationResult } from 'express-validator'
import { prisma } from '../lib/prisma'
import { stringifyJsonArray } from '../utils/serialization'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = express.Router()

/**
 * @swagger
 * /api/solutions:
 *   post:
 *     summary: Create a new solution
 *     tags: [Solutions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - problemId
 *               - title
 *               - description
 *             properties:
 *               problemId:
 *                 type: string
 *               title:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 200
 *               description:
 *                 type: string
 *                 minLength: 20
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Solution created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticateToken, [
  body('problemId').isString().notEmpty(),
  body('title').isLength({ min: 5, max: 200 }).trim(),
  body('description').isLength({ min: 20 }).trim(),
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

    const { problemId, title, description, images = [] } = req.body

    // Check if problem exists
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
    })

    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' })
    }

    const solution = await prisma.solution.create({
      data: {
        title,
        description,
        images: stringifyJsonArray(images),
        problemId,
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
            votes: true,
            comments: true,
          },
        },
      },
    })

    res.status(201).json(solution)
  } catch (error) {
    console.error('Create solution error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/solutions/{id}:
 *   put:
 *     summary: Update solution
 *     tags: [Solutions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Solution ID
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
 *                 enum: [PENDING, ACCEPTED, REJECTED]
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Solution updated successfully
 *       403:
 *         description: Forbidden - not the author
 *       404:
 *         description: Solution not found
 */
router.put('/:id', authenticateToken, [
  body('title').optional().isLength({ min: 5, max: 200 }).trim(),
  body('description').optional().isLength({ min: 20 }).trim(),
  body('status').optional().isIn(['PENDING', 'ACCEPTED', 'REJECTED']),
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
    if (updateData.images !== undefined) {
      updateData.images = stringifyJsonArray(updateData.images)
    }

    // Check if solution exists and user has permission
    const existingSolution = await prisma.solution.findUnique({
      where: { id },
    })

    if (!existingSolution) {
      return res.status(404).json({ message: 'Solution not found' })
    }

    // Check if user is the author
    if (existingSolution.authorId !== req.user!.id) {
      return res.status(403).json({ message: 'Not authorized to update this solution' })
    }

    const solution = await prisma.solution.update({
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
            votes: true,
            comments: true,
          },
        },
      },
    })

    res.json(solution)
  } catch (error) {
    console.error('Update solution error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

/**
 * @swagger
 * /api/solutions/{id}:
 *   delete:
 *     summary: Delete solution
 *     tags: [Solutions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Solution ID
 *     responses:
 *       200:
 *         description: Solution deleted successfully
 *       403:
 *         description: Forbidden - not the author
 *       404:
 *         description: Solution not found
 */
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params

    // Check if solution exists and user has permission
    const existingSolution = await prisma.solution.findUnique({
      where: { id },
    })

    if (!existingSolution) {
      return res.status(404).json({ message: 'Solution not found' })
    }

    // Check if user is the author
    if (existingSolution.authorId !== req.user!.id) {
      return res.status(403).json({ message: 'Not authorized to delete this solution' })
    }

    await prisma.solution.delete({
      where: { id },
    })

    res.json({ message: 'Solution deleted successfully' })
  } catch (error) {
    console.error('Delete solution error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

export default router
