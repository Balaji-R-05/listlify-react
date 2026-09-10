import { MongoClient } from 'mongodb'
import { databaseName, mongoUri } from './env.js'

const mongoClient = new MongoClient(mongoUri)
let databasePromise

export const getDatabase = async () => {
  if (!databasePromise) {
    databasePromise = mongoClient.connect().then((client) => client.db(databaseName))
  }
  return databasePromise
}