import { Router } from 'express'
import { ObjectId } from 'mongodb'
import { getDatabase } from '../config/database.js'
import { asyncRoute } from '../middleware/asyncRoute.js'
import { authenticate } from '../middleware/authenticate.js'
import { formatTodo } from '../utils/serializers.js'

const todoRouter = Router()

todoRouter.use(authenticate)

todoRouter.get('/', asyncRoute(async (req, res) => {
    const database = await getDatabase()
    const todos = await database.collection('todos')
        .find({ userId: req.userId })
        .sort({ createdAt: 1 })
        .toArray()

    return res.json(todos.map(formatTodo))
}))

todoRouter.post('/', asyncRoute(async (req, res) => {
    const text = req.body.text?.trim()
    if (!text) return res.status(400).json({ message: 'Task text is required' })

    const database = await getDatabase()
    const todo = {
        userId: req.userId,
        text,
        isComplete: false,
        createdAt: new Date(),
    }
    const result = await database.collection('todos').insertOne(todo)
    todo._id = result.insertedId

    return res.status(201).json(formatTodo(todo))
}))

todoRouter.patch('/:id', asyncRoute(async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid task id' })

    const changes = {}
    if (typeof req.body.text === 'string' && req.body.text.trim()) changes.text = req.body.text.trim()
    if (typeof req.body.isComplete === 'boolean') changes.isComplete = req.body.isComplete
    if (!Object.keys(changes).length) return res.status(400).json({ message: 'No valid changes supplied' })

    const database = await getDatabase()
    const updatedTodo = await database.collection('todos').findOneAndUpdate(
        { _id: ObjectId.createFromHexString(req.params.id), userId: req.userId },
        { $set: changes },
        { returnDocument: 'after' },
    )

    if (!updatedTodo) return res.status(404).json({ message: 'Task not found' })
    return res.json(formatTodo(updatedTodo))
}))

todoRouter.delete('/completed', asyncRoute(async (req, res) => {
    const database = await getDatabase()
    await database.collection('todos').deleteMany({ userId: req.userId, isComplete: true })
    return res.status(204).send()
}))

todoRouter.delete('/:id', asyncRoute(async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid task id' })

    const database = await getDatabase()
    const result = await database.collection('todos').deleteOne({
        _id: ObjectId.createFromHexString(req.params.id),
        userId: req.userId,
    })

    if (!result.deletedCount) return res.status(404).json({ message: 'Task not found' })
    return res.status(204).send()
}))

export default todoRouter