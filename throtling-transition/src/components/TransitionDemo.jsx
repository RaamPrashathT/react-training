import { memo, useMemo, useState, useTransition } from 'react'

const WORDS = [
  'react',
  'state',
  'render',
  'hook',
  'fiber',
  'input',
  'search',
  'list',
  'priority',
  'transition',
  'update',
  'browser',
]

function createRandomItems(count) {
  return Array.from({ length: count }, (_, index) => {
    const firstWord = WORDS[Math.floor(Math.random() * WORDS.length)]
    const secondWord = WORDS[Math.floor(Math.random() * WORDS.length)]
    const score = Math.floor(Math.random() * 100_000)

    return {
      id: index + 1,
      title: `${firstWord} ${secondWord} item ${index + 1}`,
      category: firstWord,
      score,
    }
  })
}

function getRenderCost(seed) {
  let total = 0

  for (let i = 0; i < 1_200; i += 1) {
    total += Math.sqrt(seed + i) % 13
  }

  return total.toFixed(2)
}

const ResultItem = memo(function ResultItem({ item }) {
  // This calculation makes each row a little expensive so the transition has
  // visible work to schedule when many rows are rendered.
  const renderCost = getRenderCost(item.score)

  return (
    <li className="result-row">
      <span>
        #{item.id} {item.title}
      </span>
      <small>
        {item.category} · score {item.score} · calc {renderCost}
      </small>
    </li>
  )
})

function TransitionDemo() {
  const items = useMemo(() => createRandomItems(20_000), [])
  const [query, setQuery] = useState('')
  const [filteredItems, setFilteredItems] = useState(items)
  const [isPending, startTransition] = useTransition()

  function handleSearchChange(event) {
    const nextQuery = event.target.value
    setQuery(nextQuery)

    // Filtering and setting the large list are marked as a transition so React
    // can keep the input update urgent and render the slower list update later.
    startTransition(() => {
      const normalizedQuery = nextQuery.trim().toLowerCase()

      if (!normalizedQuery) {
        setFilteredItems(items)
        return
      }

      setFilteredItems(
        items.filter((item) => {
          return (
            item.title.includes(normalizedQuery) ||
            item.category.includes(normalizedQuery)
          )
        }),
      )
    })
  }

  const visibleItems = filteredItems.slice(0, 600)

  return (
    <section className="demo-panel" aria-labelledby="transition-title">
      <div className="section-heading">
        <p className="eyebrow">Part 2</p>
        <h2 id="transition-title">React useTransition demo</h2>
        <p>
          The input state updates immediately. The filtered list state is a
          lower-priority transition, so React can show pending feedback while it
          works through a heavy render.
        </p>
      </div>

      <label className="field">
        Search 20,000 generated objects
        <input
          type="search"
          value={query}
          onChange={handleSearchChange}
          placeholder="Try react, state, hook, priority..."
        />
      </label>

      <div className="list-toolbar">
        <p>
          Showing {visibleItems.length.toLocaleString()} of{' '}
          {filteredItems.length.toLocaleString()} matches
        </p>
        {isPending && <span className="pending">Rendering transition...</span>}
      </div>

      <ul className="result-list" aria-busy={isPending}>
        {visibleItems.map((item) => (
          <ResultItem key={item.id} item={item} />
        ))}
      </ul>
    </section>
  )
}

export default TransitionDemo
