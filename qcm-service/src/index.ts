import 'dotenv/config'
import express from 'express'
import qcmsRouter from './routes/qcms.js'

const app = express()

app.use(express.json())

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'qcm-service' }))
app.use('/api/qcms', qcmsRouter)

const PORT = process.env.PORT ?? 3001
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
