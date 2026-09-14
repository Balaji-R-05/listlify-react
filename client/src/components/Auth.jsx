import { useState } from 'react'
import { login, register } from '../api'

const Auth = ({ onAuthenticated }) => {
  const [isRegistering, setIsRegistering] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const result = isRegistering
        ? await register(name, email, password)
        : await login(email, password)
      onAuthenticated(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen grid place-items-center p-4 bg-[#151522] bg-[linear-gradient(120deg,_#12121d,_#202035)]">
      <form onSubmit={submit} className="w-full max-w-md rounded-xl bg-white p-7 shadow-xl">
        <h1 className="text-3xl font-semibold text-slate-900">Listlify</h1>
        <p className="mt-2 text-slate-500">
          {isRegistering ? 'Create an account to save your tasks.' : 'Sign in to access your tasks.'}
        </p>

        {isRegistering && (
          <label className="mt-6 block text-sm font-medium text-slate-700">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 h-12 w-full rounded border border-slate-300 px-3 outline-none focus:border-orange-500"
              required
            />
          </label>
        )}

        <label className="mt-6 block text-sm font-medium text-slate-700">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 h-12 w-full rounded border border-slate-300 px-3 outline-none focus:border-orange-500"
            required
          />
        </label>

        <label className="mt-4 block text-sm font-medium text-slate-700">
          Password
          <input
            type="password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 h-12 w-full rounded border border-slate-300 px-3 outline-none focus:border-orange-500"
            required
          />
        </label>

        {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 h-12 w-full rounded bg-orange-600 text-white transition-colors hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? 'Please wait...' : isRegistering ? 'Create account' : 'Sign in'}
        </button>

        <button
          type="button"
          onClick={() => {
            setIsRegistering((current) => !current)
            setError('')
          }}
          className="mt-4 w-full text-sm text-slate-500 underline underline-offset-4 hover:text-orange-600"
        >
          {isRegistering ? 'Already have an account? Sign in' : 'Need an account? Register'}
        </button>
      </form>
    </main>
  )
}

export default Auth
