import { Router } from 'express'

export function createLabRouter(service) {
  const router = Router()

  // Availability check endpoint:
  // GET /api/labs/availability?weekday=Monday&startTime=09:00&endTime=10:00
  router.get('/availability', async (req, res, next) => {
    try {
      const result = await service.checkAvailability({
        weekday: req.query.weekday,
        startTime: req.query.startTime,
        endTime: req.query.endTime,
        search: req.query.search,
        block: req.query.block,
        status: req.query.status,
      })
      res.json(result)
    } catch (error) {
      next(error)
    }
  })

  // List laboratories (or evaluate availability if weekday + startTime + endTime are supplied)
  router.get('/', async (req, res, next) => {
    try {
      const { weekday, startTime, endTime, search, block, status, activeOnly } = req.query
      if (weekday && startTime && endTime) {
        const result = await service.checkAvailability({
          weekday,
          startTime,
          endTime,
          search,
          block,
          status,
        })
        return res.json(result)
      }

      const labs = await service.listLaboratories({
        search,
        block,
        activeOnly: activeOnly !== 'false',
      })
      res.json({ labs, totalLabs: labs.length })
    } catch (error) {
      next(error)
    }
  })

  router.get('/:id', async (req, res, next) => {
    try {
      const lab = await service.getLaboratoryById(req.params.id)
      res.json({ lab })
    } catch (error) {
      next(error)
    }
  })

  router.post('/', async (req, res, next) => {
    try {
      const lab = await service.createLaboratory(req.body)
      res.status(201).json({ lab })
    } catch (error) {
      next(error)
    }
  })

  router.patch('/:id', async (req, res, next) => {
    try {
      const lab = await service.updateLaboratory(req.params.id, req.body)
      res.json({ lab })
    } catch (error) {
      next(error)
    }
  })

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await service.deleteLaboratory(req.params.id)
      res.json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
