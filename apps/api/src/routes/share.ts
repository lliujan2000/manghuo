import express from 'express'
import prisma from '@manghuo/database'

const router = express.Router()

router.get('/:token', async (req, res) => {
  try {
    const { token } = req.params

    const user = await prisma.user.findUnique({
      where: { shareToken: token },
      select: {
        id: true,
        username: true,
        avatar: true,
        records: {
          orderBy: { date: 'desc' },
          take: 7,
          select: {
            date: true,
            busyContent: true,
            mood: true,
            busyScore: true,
            summary: true
          }
        }
      }
    })

    if (!user) {
      return res.status(404).json({ error: 'Share not found' })
    }

    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'Server error' })
  }
})

export default router