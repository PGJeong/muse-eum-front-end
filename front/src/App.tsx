import viteLogo from '/vite.svg'
import './App.css'
import useCountStore from './store/useCountStore'

function App() {
  const { count, increment, decrement, reset } = useCountStore()

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
      </div>
      <h1>MUSE:EUM</h1>
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <h1 className="text-3xl font-bold text-blue-600">Hello TailwindCSS!</h1>
      </div>
      {/* Zustand Store 사용 예제 */}
      <div className="card">
        <div className="flex gap-4 justify-center items-center">
          <button
            onClick={decrement}
            className="px-4 py-2 bg-red-500 text-white rounded"
          >
            -
          </button>
          <span className="text-2xl">count is {count}</span>
          <button
            onClick={increment}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            +
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-500 text-white rounded"
          >
            Reset
          </button>
          </div>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
