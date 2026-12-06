import { createApp } from './app.js'
import { env, validateEnv } from './config/env.js'

validateEnv()

const app = createApp()

app.listen(env.port, () => {
  console.log(`LabSlot backend listening on http://localhost:${env.port}`)
})
