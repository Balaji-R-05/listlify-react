import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ObjectId } from 'mongodb'

process.env.MONGODB_URI ||= 'mongodb://localhost:27017'
process.env.JWT_SECRET ||= 'unit-test-secret'

const { authenticate } = await import('../middleware/authenticate.js')
const { asyncRoute } = await import('../middleware/asyncRoute.js')
const { formatTodo, formatUser } = await import('../utils/serializers.js')
const { createToken } = await import('../utils/tokens.js')

const responseFor = () => {
  const response = {
    statusCode: 200,
    body: undefined,
    status(code) {
      response.statusCode = code
      return response
    },
    json(body) {
      response.body = body
      return response
    },
  }
  return response
}

test('formatUser and formatTodo serialize Mongo ids and public fields', () => {
  const id = new ObjectId('507f1f77bcf86cd799439011')

  assert.deepEqual(formatUser({ _id: id, name: 'Ada', email: 'ada@example.com', passwordHash: 'secret' }), {
    id: id.toString(),
    name: 'Ada',
    email: 'ada@example.com',
  })
  assert.deepEqual(formatTodo({ _id: id, text: 'Write tests', isComplete: false, userId: id }), {
    id: id.toString(),
    text: 'Write tests',
    isComplete: false,
  })
})

test('createToken creates a token accepted by authenticate', () => {
  const id = new ObjectId()
  const token = createToken({ _id: id, email: 'ada@example.com' })
  const request = { headers: { authorization: `Bearer ${token}` } }
  const response = responseFor()
  let nextCalled = false

  authenticate(request, response, () => {
    nextCalled = true
  })

  assert.equal(nextCalled, true)
  assert.equal(response.statusCode, 200)
  assert.equal(request.userId.toString(), id.toString())
})

test('authenticate rejects missing, malformed, and invalid tokens', () => {
  for (const authorization of [undefined, 'Basic credentials', 'Bearer invalid']) {
    const request = { headers: authorization ? { authorization } : {} }
    const response = responseFor()
    let nextCalled = false

    authenticate(request, response, () => {
      nextCalled = true
    })

    assert.equal(nextCalled, false)
    assert.equal(response.statusCode, 401)
    assert.match(response.body.message, /Authentication required|Invalid or expired session/)
  }
})

test('authenticate rejects a valid token with an invalid subject', () => {
  const token = createToken({ _id: 'not-an-object-id', email: 'ada@example.com' })
  const response = responseFor()

  authenticate({ headers: { authorization: `Bearer ${token}` } }, response, () => {})

  assert.equal(response.statusCode, 401)
  assert.equal(response.body.message, 'Invalid session')
})

test('asyncRoute forwards rejected handlers to next', async () => {
  const expectedError = new Error('database unavailable')
  const next = (error) => {
    assert.equal(error, expectedError)
  }

  await new Promise((resolve) => {
    asyncRoute(async () => {
      throw expectedError
    })({}, {}, (error) => {
      next(error)
      resolve()
    })
  })
})