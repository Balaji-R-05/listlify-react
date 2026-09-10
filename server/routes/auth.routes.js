import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { getDatabase } from '../config/database.js'
import { asyncRoute } from '../middleware/asyncRoute.js'
import { formatUser } from '../utils/serializers.js'
import { createToken } from '../utils/tokens.js'

const authRouter = Router()

authRouter.post('/register', asyncRoute(async (req, res) => {
    const name = req.body.name?.trim()
    const email = req.body.email?.trim().toLowerCase()
    const password = req.body.password || ''

    if (!name || !email || password.length < 8) {
        return res.status(400).json({ message: 'Name, email, and a password of at least 8 characters are required' })
    }

    const database = await getDatabase()
    const user = {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 12),
        createdAt: new Date(),
    }

    try {
        const result = await database.collection('users').insertOne(user)
        user._id = result.insertedId
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: 'An account with that email already exists' })
        throw error
    }

    return res.status(201).json({ token: createToken(user), user: formatUser(user) })
}))

authRouter.post('/login', asyncRoute(async (req, res) => {
    const email = req.body.email?.trim().toLowerCase()
    const password = req.body.password || ''
    const database = await getDatabase()
    const user = await database.collection('users').findOne({ email })

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ message: 'Invalid email or password' })
    }

    return res.json({ token: createToken(user), user: formatUser(user) })
}))

export default authRouter