import { useEffect, useState } from 'react'
import { readJson, writeJson } from '../utils/localStorage'

export function useLocalStorageState<T>(key: string, initialValue: T) {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue
    const existing = readJson<T>(window.localStorage.getItem(key))
    return existing ?? initialValue
  })

  useEffect(() => {
    writeJson<T>(key, state)
  }, [key, state])

  return [state, setState] as const
}

