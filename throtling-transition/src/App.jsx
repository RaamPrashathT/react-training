import ThrottleDemo from './components/ThrottleDemo.jsx'
import TransitionDemo from './components/TransitionDemo.jsx'
import './App.css'

function App() {
  return (
    <main className="app-shell">
      <header className="page-header">
        <p className="eyebrow">Advanced React concepts</p>
        <h1>Throttling and useTransition</h1>
        <p>
          Two small demos that show how to delay expensive work and keep the
          interface responsive while React renders slower updates.
        </p>
      </header>

      <ThrottleDemo />
      <TransitionDemo />

      <section className="explanation" aria-labelledby="takeaways-title">
        <h2 id="takeaways-title">Key takeaways</h2>
        <div className="takeaway-grid">
          <article>
            <h3>Why throttling is useful</h3>
            <p>
              Throttling limits how often expensive work can run. It is helpful
              for search boxes, scroll handlers, resize events, and anything
              that can fire many times in a short period.
            </p>
          </article>

          <article>
            <h3>Why useTransition exists</h3>
            <p>
              <code>useTransition</code> lets React treat some state updates as
              less urgent. Urgent updates, like typing into an input, can stay
              responsive while slower UI updates render afterward.
            </p>
          </article>

          <article>
            <h3>What useTransition does not do</h3>
            <p>
              <code>useTransition</code> only changes the priority of React
              state updates. It does not pause or move arbitrary JavaScript work
              off the main thread, so heavy synchronous code can still block the
              browser.
            </p>
          </article>
        </div>
      </section>
    </main>
  )
}

export default App
