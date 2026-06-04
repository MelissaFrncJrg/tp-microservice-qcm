import 'dotenv/config'
import express from 'express'
import authRouter from './routes/auth.js'
import usersRouter from './routes/users.js'

const app = express()

app.use(express.json())

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'auth-service' }))
app.use('/auth/local', authRouter)
app.use('/users', usersRouter)

const PORT = process.env.PORT ?? 3002
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
