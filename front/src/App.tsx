import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navigation from '@components/Navigation'
import HomePage from '@pages/HomePage'
import LoginPage from '@pages/LoginPage'
import SignupPage from '@pages/SignupPage'
import ArchivePage from '@pages/ArchivePage'
import PhotobookDetailPage from '@pages/PhotobookDetailPage'
import './App.css'
// import { OnboardingFlow } from './components/OnboardingFlow';
import HomePage from './pages/HomePage'
import WaitingRoomPage from './pages/WaitingRoomPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/waiting-room" element={<WaitingRoomPage />} />
        {/* <Route
          path="/waiting-room"
          element={
            <OnboardingFlow>
              <WaitingRoomPage />
            </OnboardingFlow>
          }
        /> */}
      </Routes>
      <div className="App">
        <Navigation />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/archive/:id" element={<PhotobookDetailPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
