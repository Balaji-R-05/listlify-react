import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'
import { jwtSecret } from '../config/env.js'

export const authenticate = (req, res, next) => {
    const authorization = req.headers.authorization || ''
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null

    if (!token) return res.status(401).json({ message: 'Authentication required' })

    try {
        const payload = jwt.verify(token, jwtSecret)
        if (typeof payload !== 'object' || typeof payload.sub !== 'string' || !ObjectId.isValid(payload.sub)) {
            return res.status(401).json({ message: 'Invalid session' })
        }
        req.userId = ObjectId.createFromHexString(payload.sub)
        return next()
    } catch {
        return res.status(401).json({ message: 'Invalid or expired session' })
    }
}