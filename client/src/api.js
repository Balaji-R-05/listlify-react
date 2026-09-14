const request = async (path, options = {}) => {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const error = new Error(body.message || 'Request failed')
    error.status = response.status
    throw error
  }

  return response.status === 204 ? null : response.json()
}

const withToken = (token) => ({
  Authorization: `Bearer ${token}`,
})

export const login = (email, password) => request('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password }),
})

export const register = (name, email, password) => request('/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name, email, password }),
})

export const getTodos = (token) => request('/todos', {
  headers: withToken(token),
})

export const createTodo = (token, text) => request('/todos', {
  method: 'POST',
  headers: withToken(token),
  body: JSON.stringify({ text }),
})

export const updateTodo = (token, id, changes) => request(`/todos/${id}`, {
  method: 'PATCH',
  headers: withToken(token),
  body: JSON.stringify(changes),
})

export const removeTodo = (token, id) => request(`/todos/${id}`, {
  method: 'DELETE',
  headers: withToken(token),
})

export const removeCompletedTodos = (token) => request('/todos/completed', {
  method: 'DELETE',
  headers: withToken(token),
})
