import { useEffect, useState } from 'react'
import useThrottle from '../hooks/useThrottle.js'

function runExpensiveCalculation(text) {
  let total = 0

  for (let i = 0; i < 8_000_000; i += 1) {
    total += (i * (text.length + 1)) % 97
  }

  return total
}

function ThrottleDemo() {
  const [inputValue, setInputValue] = useState('')
  const [expensiveRuns, setExpensiveRuns] = useState(0)
  const throttledValue = useThrottle(inputValue, 800)

  useEffect(() => {
    // The expensive work depends on the throttled value, so rapid typing does
    // not run this effect for every single key press.
    const result = runExpensiveCalculation(throttledValue)
    setExpensiveRuns((count) => count + 1)
    console.log('Expensive throttled operation ran:', {
      throttledValue,
      result,
    })
  }, [throttledValue])

  return (
    <section className="demo-panel" aria-labelledby="throttle-title">
      <div className="section-heading">
        <p className="eyebrow">Part 1</p>
        <h2 id="throttle-title">Custom useThrottle hook</h2>
        <p>
          Type quickly and watch the raw value change immediately while the
          throttled value updates at most once every 800ms.
        </p>
      </div>

      <label className="field">
        Try typing quickly
        <input
          type="text"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          placeholder="Start typing..."
        />
      </label>

      <div className="stats-grid">
        <div>
          <span>Raw input</span>
          <strong>{inputValue || 'Empty'}</strong>
        </div>
        <div>
          <span>Throttled value</span>
          <strong>{throttledValue || 'Empty'}</strong>
        </div>
        <div>
          <span>Expensive operations</span>
          <strong>{expensiveRuns}</strong>
        </div>
      </div>
    </section>
  )
}

export default ThrottleDemo
