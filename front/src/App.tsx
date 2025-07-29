import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navigation from '@components/Navigation'
import HomePage from '@pages/HomePage'
import LoginPage from '@pages/LoginPage'
import SignupPage from '@pages/SignupPage'
import './App.css'

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
