import { useCallback, useState } from 'react'
import Auth from './components/Auth.jsx'
import Todo from './components/Todo.jsx'

const App = () => {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem('listlify-session'))
    } catch {
      return null
    }
  })

  const authenticated = (result) => {
    window.localStorage.setItem('listlify-session', JSON.stringify(result))
    setSession(result)
  }

  const signOut = useCallback(() => {
    window.localStorage.removeItem('listlify-session')
    setSession(null)
  }, [])

  if (!session?.token) return <Auth onAuthenticated={authenticated} />

  return (
    <div className="min-h-screen bg-[#151522] bg-[linear-gradient(120deg,_#12121d,_#202035)] grid py-4">
      <Todo session={session} onSignOut={signOut} />
    </div>
  )
}

export default App