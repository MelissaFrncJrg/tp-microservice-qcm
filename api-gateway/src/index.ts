import 'dotenv/config'
import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'

const app = express()
app.use(express.json())

const middleware = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authRequest = await fetch(process.env.AUTH_SERVICE_URL + '/users/me', {
    headers: {
      Authorization: req.headers.authorization || '',
    }
  })

  console.log('Auth request status:', authRequest.status)

  if (!authRequest.ok) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'You must be authenticated to access this resource',
    })
  } else {
    next()
  }
}

const QCM_SERVICE_URL = process.env.QCM_SERVICE_URL
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL

/** @type {import('http-proxy-middleware').RequestHandler<import('express').Request, import('express').Response>} */
const qcmProxy = createProxyMiddleware({
  target: QCM_SERVICE_URL + '/api/qcms',
  changeOrigin: true,
})

const authProxy = createProxyMiddleware({
  target: AUTH_SERVICE_URL + '/auth/local',
  changeOrigin: true,
})

app.use('/auth/local', authProxy)

app.use('/api/qcms', middleware, qcmProxy)

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'api-gateway' }))

const PORT = process.env.PORT ?? 3000
app.listen(PORT, () => console.log(`Gateway running on port ${PORT}`))
