import express from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import prisma from '@manghuo/database'

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET || 'manghuo-secret-key'

const authMiddleware = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'No token' })

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
    req.userId = decoded.userId
    next()
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}

const checkinSchema = z.object({
  busyContent: z.string().optional(),
  mood: z.string().optional(),
  busyScore: z.number().min(1).max(10).optional(),
  summary: z.string().optional(),
  tomorrowPlan: z.string().optional()
})

// Checkin - create/update today's record
router.post('/checkin', authMiddleware, async (req, res) => {
  try {
    const data = checkinSchema.parse(req.body)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const record = await prisma.record.upsert({
      where: {
        userId_date: {
          userId: req.userId,
          date: today
        }
      },
      update: {
        ...data,
        checkinTime: new Date()
      },
      create: {
        userId: req.userId,
        date: today,
        checkinTime: new Date(),
        ...data
      }
    })

    res.json(record)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors })
    }
    res.status(500).json({ error: 'Server error' })
  }
})

// Get today's record
router.get('/today', authMiddleware, async (req, res) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const record = await prisma.record.findFirst({
      where: {
        userId: req.userId,
        date: today
      }
    })

    res.json(record)
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Get history records
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { page = '1', limit = '30' } = req.query
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)

    const [records, total] = await Promise.all([
      prisma.record.findMany({
        where: { userId: req.userId },
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit as string)
      }),
      prisma.record.count({ where: { userId: req.userId } })
    ])

    res.json({ records, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Finish today's work
router.post('/finish', authMiddleware, async (req, res) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const record = await prisma.record.findFirst({
      where: { userId: req.userId, date: today }
    })

    if (!record) {
      return res.status(404).json({ error: 'No checkin record today' })
    }

    const updated = await prisma.record.update({
      where: { id: record.id },
      data: { finishTime: new Date() }
    })

    res.json(updated)
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Get stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const records = await prisma.record.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 30
    })

    const moodScore: Record<string, number> = {
      great: 5,
      good: 4,
      okay: 3,
      bad: 2,
      terrible: 1
    }

    const recordsWithMood = records.filter(r => r.mood)
    const recordsWithScore = records.filter(r => r.busyScore)

    const totalMoodScore = recordsWithMood.reduce((acc, r) => acc + (moodScore[r.mood!] || 3), 0)
    const totalScore = records.reduce((acc, r) => acc + (r.busyScore || 0), 0)

    const stats = {
      totalDays: records.length,
      avgMood: recordsWithMood.length > 0 ? totalMoodScore / recordsWithMood.length : 0,
      avgScore: recordsWithScore.length > 0 ? totalScore / recordsWithScore.length : 0,
      moodDistribution: {
        great: records.filter(r => r.mood === 'great').length,
        good: records.filter(r => r.mood === 'good').length,
        okay: records.filter(r => r.mood === 'okay').length,
        bad: records.filter(r => r.mood === 'bad').length,
        terrible: records.filter(r => r.mood === 'terrible').length
      }
    }

    res.json(stats)
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

export default router