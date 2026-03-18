import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '@manghuo/database'

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET || 'manghuo-secret-key'

const adminAuth = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'No token' })
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { adminId: string }
    req.adminId = decoded.adminId
    next()
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
}

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    
    const admin = await prisma.adminUser.findUnique({ where: { username } })
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const valid = await bcrypt.compare(password, admin.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = jwt.sign({ adminId: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: '1d' })
    res.json({ token, admin: { id: admin.id, username: admin.username, role: admin.role } })
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Dashboard stats
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const [userCount, recordCount, recentUsers] = await Promise.all([
      prisma.user.count(),
      prisma.record.count(),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, email: true, username: true, createdAt: true }
      })
    ])

    res.json({ userCount, recordCount, recentUsers })
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// User management
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = '1', limit = '20' } = req.query
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
        select: { id: true, email: true, username: true, status: true, createdAt: true, _count: { select: { records: true } } }
      }),
      prisma.user.count()
    ])

    res.json({ users, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Record management
router.get('/records', adminAuth, async (req, res) => {
  try {
    const { page = '1', limit = '20', userId } = req.query
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string)

    const where = userId ? { userId: userId as string } : {}

    const [records, total] = await Promise.all([
      prisma.record.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string),
        include: { user: { select: { email: true, username: true } } }
      }),
      prisma.record.count({ where })
    ])

    res.json({ records, total, page: parseInt(page as string), limit: parseInt(limit as string) })
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

export default router