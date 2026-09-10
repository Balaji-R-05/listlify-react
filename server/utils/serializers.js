export const formatUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
})

export const formatTodo = (todo) => ({
    id: todo._id.toString(),
    text: todo.text,
    isComplete: todo.isComplete,
})