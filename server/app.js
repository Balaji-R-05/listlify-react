import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { clientOrigin } from './config/env.js'
import { errorHandler } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.routes.js'
import todoRoutes from './routes/todo.routes.js'

const app = express()

app.use(cors({ origin: clientOrigin }))
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/todos', todoRoutes)
app.use(errorHandler)

export default app