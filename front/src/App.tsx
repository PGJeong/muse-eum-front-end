import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'
// import { OnboardingFlow } from './components/OnboardingFlow';
import HomePage from './pages/HomePage'
import WaitingRoomPage from './pages/WaitingRoomPage'
import VideoRoomPage from './pages/VideoRoomPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/waiting-room" element={<WaitingRoomPage />} />
        <Route path="/video-room" element={<VideoRoomPage />} />
        {/* <Route
          path="/waiting-room"
          element={
            <OnboardingFlow>
              <WaitingRoomPage />
            </OnboardingFlow>
          }
        /> */}
      </Routes>
    </Router>
  )
}

export default App
