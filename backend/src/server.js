import mongoose from 'mongoose'
import http from 'http'
import app from './app.js'
import { PORT, MONGODB_URI } from './config.js'
import { seedIfEmpty } from './seed/seedData.js'
import { initSocket } from './socket.js'

async function main() {
  await mongoose.connect(MONGODB_URI)
  console.log('MongoDB connected')
  await seedIfEmpty()
  
  const server = http.createServer(app)
  initSocket(server)

  server.listen(PORT, () => {
    console.log(`BTBS API http://localhost:${PORT}`)
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
