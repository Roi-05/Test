import express from 'express'
import { prisma } from '../lib/prisma'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { addClient, removeClient } from '../lib/notify'

const router = express.Router()

// List notifications
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const items = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    res.json(items)
  } catch (error) {
    console.error('List notifications error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Mark all as read
router.post('/read', authenticateToken, async (req: AuthRequest, res) => {
  try {
    await prisma.notification.updateMany({ where: { userId: req.user!.id }, data: { read: true } })
    res.json({ message: 'ok' })
  } catch (error) {
    console.error('Mark read error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// SSE stream
router.get('/stream', authenticateToken, async (req: AuthRequest, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  addClient(req.user!.id, res)
  res.write(`data: ${JSON.stringify({ type: 'hello' })}\n\n`)

  req.on('close', () => {
    removeClient(res)
    res.end()
  })
})

export default router


