const requiredEnvironment = ['MONGODB_URI', 'JWT_SECRET']
const missingEnvironment = requiredEnvironment.filter((name) => !process.env[name])

if (missingEnvironment.length) {
  throw new Error(`Missing environment variables: ${missingEnvironment.join(', ')}`)
}

export const port = Number(process.env.PORT || 5000)
export const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
export const jwtSecret = process.env.JWT_SECRET
export const databaseName = process.env.MONGODB_DB_NAME || 'listlify'
export const mongoUri = process.env.MONGODB_URI