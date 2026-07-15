import { useEffect, useRef, useState } from 'react'

function useThrottle(value, delay) {
  const [throttledValue, setThrottledValue] = useState(value)
  const lastUpdated = useRef(Date.now())
  const timeoutId = useRef(null)

  useEffect(() => {
    const elapsed = Date.now() - lastUpdated.current
    const remainingDelay = delay - elapsed

    if (remainingDelay <= 0) {
      lastUpdated.current = Date.now()
      setThrottledValue(value)
      return
    }

    timeoutId.current = window.setTimeout(() => {
      lastUpdated.current = Date.now()
      setThrottledValue(value)
    }, remainingDelay)

    return () => {
      window.clearTimeout(timeoutId.current)
    }
  }, [value, delay])

  return throttledValue
}

export default useThrottle
