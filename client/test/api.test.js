import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import {
  createTodo,
  getTodos,
  login,
  register,
  removeCompletedTodos,
  removeTodo,
  updateTodo,
} from '../src/api.js'

const originalFetch = globalThis.fetch

const mockResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
})

afterEach(() => {
  globalThis.fetch = originalFetch
})

test('register sends credentials and returns the response', async () => {
  let request
  globalThis.fetch = async (url, options) => {
    request = { url, options }
    return mockResponse({ token: 'token' }, 201)
  }

  const result = await register(' Ada ', 'ADA@example.com', 'password123')

  assert.deepEqual(result, { token: 'token' })
  assert.equal(request.url, '/api/auth/register')
  assert.equal(request.options.method, 'POST')
  assert.equal(request.options.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(request.options.body), {
    name: ' Ada ',
    email: 'ADA@example.com',
    password: 'password123',
  })
})

test('login sends credentials', async () => {
  let request
  globalThis.fetch = async (url, options) => {
    request = { url, options }
    return mockResponse({ token: 'token' })
  }

  await login('user@example.com', 'password123')

  assert.equal(request.url, '/api/auth/login')
  assert.deepEqual(JSON.parse(request.options.body), {
    email: 'user@example.com',
    password: 'password123',
  })
})

test('todo requests preserve JSON and authorization headers', async () => {
  const requests = []
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options })
    return mockResponse({ id: 'todo-1', text: 'Write tests', isComplete: false })
  }

  await getTodos('token')
  await createTodo('token', 'Write tests')
  await updateTodo('token', 'todo-1', { isComplete: true })
  await removeTodo('token', 'todo-1')
  await removeCompletedTodos('token')

  assert.deepEqual(requests.map(({ url, options }) => [url, options.method || 'GET']), [
    ['/api/todos', 'GET'],
    ['/api/todos', 'POST'],
    ['/api/todos/todo-1', 'PATCH'],
    ['/api/todos/todo-1', 'DELETE'],
    ['/api/todos/completed', 'DELETE'],
  ])
  for (const { options } of requests) {
    assert.equal(options.headers.Authorization, 'Bearer token')
    assert.equal(options.headers['Content-Type'], 'application/json')
  }
  assert.deepEqual(JSON.parse(requests[1].options.body), { text: 'Write tests' })
  assert.deepEqual(JSON.parse(requests[2].options.body), { isComplete: true })
})

test('API errors expose the server message and status', async () => {
  globalThis.fetch = async () => mockResponse({ message: 'Task not found' }, 404)

  await assert.rejects(
    () => removeTodo('token', 'missing'),
    (error) => error.message === 'Task not found' && error.status === 404,
  )
})

test('empty responses return null', async () => {
  globalThis.fetch = async () => mockResponse(null, 204)

  assert.equal(await removeCompletedTodos('token'), null)
})