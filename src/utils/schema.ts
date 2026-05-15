import { z } from 'zod'

export const MetricSchema = z.object({
  timestamp: z.number(),
  cpu: z.number(),
  memory: z.number(),
  traffic: z.number(),
})
