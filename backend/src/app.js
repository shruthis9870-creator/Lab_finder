import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
import { createHealthRouter } from './routes/healthRoutes.js'
import { createLabRouter } from './routes/labRoutes.js'
import { createScheduleRouter } from './routes/scheduleRoutes.js'
import { labService } from './services/labService.js'
import { HttpError } from './utils/errors.js'

export function createApp({ service = labService } = {}) {
  const app = express()

  app.use(
    cors({
      origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map(s => s.trim()),
    })
  )
  app.use(express.json())

  app.get('/', (req, res) => {
    res.json({
      name: 'LabSlot Backend API',
      endpoints: [
        'GET /api/health',
        'GET /api/labs',
        'GET /api/labs/availability?weekday=Monday&startTime=09:00&endTime=10:00',
        'GET /api/labs/:id',
        'POST /api/labs',
        'PATCH /api/labs/:id',
        'DELETE /api/labs/:id',
        'GET /api/schedules?weekday=Monday&labId=LAB01',
        'POST /api/schedules',
        'DELETE /api/schedules/:id',
      ],
    })
  })

  app.use('/api/health', createHealthRouter(service))
  app.use('/api/labs', createLabRouter(service))
  app.use('/api/schedules', createScheduleRouter(service))

  app.use((req, res) => {
    res.status(404).json({
      error: `Route not found: ${req.method} ${req.originalUrl}`,
    })
  })

  app.use((err, req, res, _next) => {
    if (err instanceof HttpError) {
      const body = { error: err.message }
      if (err.details) body.details = err.details
      return res.status(err.statusCode).json(body)
    }

    console.error('Unhandled backend error:', err)
    res.status(500).json({ error: 'Internal server error' })
  })

  return app
}
