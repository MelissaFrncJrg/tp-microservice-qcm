import 'dotenv/config'
import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'

const app = express()

const QCM_SERVICE_URL = process.env.QCM_SERVICE_URL
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL

/** @type {import('http-proxy-middleware').RequestHandler<import('express').Request, import('express').Response>} */
const qcmProxy = createProxyMiddleware({
  target: QCM_SERVICE_URL,
  changeOrigin: true,
})

const authProxy = createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
})

app.use('/auth', authProxy)

app.use('/api/qcms', qcmProxy)

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'api-gateway' }))

const PORT = process.env.PORT ?? 3000
app.listen(PORT, () => console.log(`Gateway running on port ${PORT}`))
