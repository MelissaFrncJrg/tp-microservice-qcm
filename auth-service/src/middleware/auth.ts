import jwt from 'jsonwebtoken'
import { Request, Response, NextFunction } from 'express'

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' })
    return
  }

  try {
    const token = header.slice(7)
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { id: number }
    console.log('Authenticated user ID:', token, payload.id)
    res.locals.userId = payload.id
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}
