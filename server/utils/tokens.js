import jwt from 'jsonwebtoken'
import { jwtSecret } from '../config/env.js'

export const createToken = (user) => jwt.sign(
    { sub: user._id.toString(), email: user.email },
    jwtSecret,
    { expiresIn: '7d' },
)