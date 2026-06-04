import 'dotenv/config'
import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'

const app = express()

const QCM_SERVICE_URL = process.env.QCM_SERVICE_URL ?? 'http://localhost:3001'

/** @type {import('http-proxy-middleware').RequestHandler<import('express').Request, import('express').Response>} */
const qcmProxy = createProxyMiddleware({
  target: QCM_SERVICE_URL,
  changeOrigin: true,
  pathFilter: '/api/qcms*',
  pathRewrite: { '^/api/qcms': '/qcms' }
})

app.use(qcmProxy)

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'api-gateway' }))

const PORT = process.env.PORT ?? 3000
app.listen(PORT, () => console.log(`Gateway running on port ${PORT}`))
