import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

process.env.MONGODB_URI ||= 'mongodb://localhost:27017'
process.env.MONGODB_DB_NAME ||= 'listlify'
process.env.JWT_SECRET ||= 'integration-test-secret'

const { default: app } = await import('../app.js')
const { closeDatabase, getDatabase } = await import('../config/database.js')

let httpServer
let baseUrl

before(async () => {
  httpServer = app.listen(0)
  await new Promise((resolve) => httpServer.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${httpServer.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => httpServer.close((error) => error ? reject(error) : resolve()))
  await closeDatabase()
})

const request = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  const body = response.status === 204 ? null : await response.json()
  return { response, body }
}

test('auth and todo API persist the complete todo lifecycle', async () => {
  const email = `integration-${Date.now()}@example.com`
  const credentials = {
    name: 'Integration User',
    email,
    password: 'password123',
  }

  const health = await request('/api/health')
  assert.equal(health.response.status, 200)
  assert.deepEqual(health.body, { status: 'ok' })

  const unauthorized = await request('/api/todos')
  assert.equal(unauthorized.response.status, 401)

  const registration = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
  assert.equal(registration.response.status, 201)
  assert.equal(registration.body.user.email, email)
  assert.ok(registration.body.token)

  const duplicate = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
  assert.equal(duplicate.response.status, 409)

  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password: 'wrongpass' }),
  })
  assert.equal(badLogin.response.status, 401)

  const login = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password: credentials.password }),
  })
  assert.equal(login.response.status, 200)
  const token = login.body.token
  const headers = { Authorization: `Bearer ${token}` }

  const invalidTodo = await request('/api/todos', {
    method: 'POST',
    headers,
    body: JSON.stringify({ text: '   ' }),
  })
  assert.equal(invalidTodo.response.status, 400)

  const firstTodo = await request('/api/todos', {
    method: 'POST',
    headers,
    body: JSON.stringify({ text: 'First task' }),
  })
  const secondTodo = await request('/api/todos', {
    method: 'POST',
    headers,
    body: JSON.stringify({ text: 'Second task' }),
  })
  assert.equal(firstTodo.response.status, 201)
  assert.equal(secondTodo.response.status, 201)

  const listed = await request('/api/todos', { headers })
  assert.equal(listed.response.status, 200)
  assert.equal(listed.body.length, 2)

  const updated = await request(`/api/todos/${firstTodo.body.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ text: 'Updated task', isComplete: true }),
  })
  assert.equal(updated.response.status, 200)
  assert.deepEqual(updated.body, {
    id: firstTodo.body.id,
    text: 'Updated task',
    isComplete: true,
  })

  const invalidUpdate = await request(`/api/todos/${firstTodo.body.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({}),
  })
  assert.equal(invalidUpdate.response.status, 400)

  const deletedCompleted = await request('/api/todos/completed', {
    method: 'DELETE',
    headers,
  })
  assert.equal(deletedCompleted.response.status, 204)

  const afterCompletedDelete = await request('/api/todos', { headers })
  assert.deepEqual(afterCompletedDelete.body.map((todo) => todo.id), [secondTodo.body.id])

  const deletedRemaining = await request(`/api/todos/${secondTodo.body.id}`, {
    method: 'DELETE',
    headers,
  })
  assert.equal(deletedRemaining.response.status, 204)

  const empty = await request('/api/todos', { headers })
  assert.deepEqual(empty.body, [])

  const database = await getDatabase()
  const userIndexes = await database.collection('users').listIndexes().toArray()
  const todoIndexes = await database.collection('todos').listIndexes().toArray()
  assert.equal(userIndexes.find((index) => index.name === 'email_1').unique, true)
  assert.ok(todoIndexes.some((index) => index.name === 'userId_1_createdAt_1'))
})