import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/client'

type Load<T> = (signal: AbortSignal) => Promise<T>

interface Settled<T> {
  load: Load<T> | null
  attempt: number
  data: T | null
  error: string | null
}

/**
 * Runs `load` when it changes and cancels the previous request, so late responses never win.
 * `load` must be memoized. Pass null to skip loading.
 */
export function useAsync<T>(load: Load<T> | null) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T>>({ load: null, attempt: 0, data: null, error: null })

  useEffect(() => {
    if (!load) return
    const controller = new AbortController()
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setSettled({ load, attempt, data, error: null })
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setSettled({ load, attempt, data: null, error: getErrorMessage(error) })
      },
    )
    return () => controller.abort()
  }, [load, attempt])

  const loading = load !== null && (settled.load !== load || settled.attempt !== attempt)
  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  return { data: settled.data, error: loading ? null : settled.error, loading, retry }
}
