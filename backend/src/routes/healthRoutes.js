import { Router } from 'express'

export function createHealthRouter(service) {
  const router = Router()

  router.get('/', async (req, res, next) => {
    try {
      const db = await service.checkDatabaseHealth()
      res.json({
        status: 'ok',
        service: 'lab-finder-backend',
        supabase: db,
      })
    } catch (error) {
      next(error)
    }
  })

  return router
}
