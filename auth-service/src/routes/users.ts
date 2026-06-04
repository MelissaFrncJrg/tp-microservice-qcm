import { Router } from 'express'
import prisma from '../prisma.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

// GET /users/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: res.locals.userId } })
    if (!user) return res.status(404).json({ error: 'User not found' })
    const { password: _, ...userWithoutPassword } = user
    res.json(userWithoutPassword)
  } catch {
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

export default router