import express from 'express'
import bcrypt from 'bcryptjs'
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

// Get current user's share token
router.get('/share-token', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { shareToken: true }
    })
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    res.json({ shareToken: user.shareToken })
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Get current user profile
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, email: true, username: true, avatar: true, shareToken: true, createdAt: true }
    })
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { username, avatar } = req.body
    
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { username, avatar },
      select: { id: true, email: true, username: true, avatar: true }
    })
    
    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Regenerate share token
router.post('/regenerate-share-token', authMiddleware, async (req, res) => {
  try {
    const newToken = crypto.randomUUID()
    
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { shareToken: newToken },
      select: { shareToken: true }
    })
    
    res.json({ shareToken: user.shareToken })
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string().optional()
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
})

router.post('/register', async (req, res) => {
  try {
    const { email, password, username } = registerSchema.parse(req.body)
    
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const shareToken = crypto.randomUUID()

    const user = await prisma.user.create({
      data: { email, passwordHash, username, shareToken }
    })

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, user: { id: user.id, email: user.email, username: user.username } })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors })
    }
    res.status(500).json({ error: 'Server error' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body)
    
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, user: { id: user.id, email: user.email, username: user.username } })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors })
    }
    res.status(500).json({ error: 'Server error' })
  }
})

export default router