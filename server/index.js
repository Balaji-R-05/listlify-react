import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { clientOrigin, port } from './config/env.js'
import { errorHandler } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.routes.js'
import todoRoutes from './routes/todo.routes.js'

const app = express()

app.use(cors({ origin: clientOrigin }))
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/todos', todoRoutes)
app.use(errorHandler)

app.listen(port, () => {
  console.log(`Listlify API listening on http://localhost:${port}`)
})