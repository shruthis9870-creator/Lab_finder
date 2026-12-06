import { Router } from 'express'

export function createScheduleRouter(service) {
  const router = Router()

  router.get('/', async (req, res, next) => {
    try {
      const schedules = await service.listSchedules({
        weekday: req.query.weekday,
        labId: req.query.labId,
      })
      res.json({ schedules, total: schedules.length })
    } catch (error) {
      next(error)
    }
  })

  router.post('/', async (req, res, next) => {
    try {
      const schedule = await service.createSchedule(req.body)
      res.status(201).json({ schedule })
    } catch (error) {
      next(error)
    }
  })

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await service.deleteSchedule(req.params.id)
      res.json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
