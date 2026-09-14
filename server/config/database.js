import { MongoClient } from 'mongodb'
import { databaseName, mongoUri } from './env.js'

const mongoClient = new MongoClient(mongoUri)
let databasePromise

export const getDatabase = async () => {
  if (!databasePromise) {
    databasePromise = mongoClient.connect().then(async (client) => {
      const database = client.db(databaseName)
      await Promise.all([
        database.collection('users').createIndex({ email: 1 }, { unique: true }),
        database.collection('todos').createIndex({ userId: 1, createdAt: 1 }),
      ])
      return database
    })
  }
  return databasePromise
}

export const closeDatabase = async () => {
  await mongoClient.close()
  databasePromise = undefined
}