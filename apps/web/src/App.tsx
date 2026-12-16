import { useEffect, useState } from 'react'
import { fetchHealth, type Health } from './api'
import './App.css'

export default function App() {
  const [health, setHealth] = useState<Health | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setError(true))
  }, [])

  return (
    <main className="shell">
      <h1>Triare</h1>
      <p className="lead">Know where your app stands and ship it securely.</p>
      <p className="status" role="status">
        {error ? 'API unreachable' : health ? `API ${health.status} · v${health.version}` : 'Checking API…'}
      </p>
    </main>
  )
}
