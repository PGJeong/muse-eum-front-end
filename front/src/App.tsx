import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
// import Navigation from '@/components/Navigation'
import HomePage from '@/pages/HomePage'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import ArchivePage from '@/pages/ArchivePage'
import PhotobookDetailPage from '@/pages/PhotobookDetailPage'
import ScriptPage from '@/pages/ScriptPage'
import WaitingRoomPage from '@/pages/WaitingRoomPage'
import VideoRoomPage from './pages/VideoRoomPage'
import ArtistVideoRoomPage from './pages/ArtistVideoRoomPage'
import EventListPage from './pages/events/EventListPage'
import EventDetailPage from './pages/EventDetailPage'
import EventCreatePage from './pages/EventCreatePage'
import MyPage from './pages/MyPage'
import ArtistManagementPage from './pages/ArtistManagementPage'
import ManagerEventsPage from './pages/events/ManagerEventsPage'
import './App.css'
import MyEventsPage from './pages/events/MyEventsPage'
import ChatPage from './pages/ChatPage'

function App() {
  return (
    <Router>
      <div className="App">
        {/* <Navigation /> */}
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/mypage" element={<MyPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/archive/:id" element={<PhotobookDetailPage />} />
            <Route path="/script/:id" element={<ScriptPage />} />
            {/* <Route path="/waiting-room" element={<WaitingRoomPage />} /> */}
            <Route
              path="/waiting-room/:eventId"
              element={<WaitingRoomPage />}
            />{' '}
            <Route path="/video-room" element={<VideoRoomPage />} />
            <Route
              path="/artist-video-room/:eventId"
              element={<ArtistVideoRoomPage />}
            />
            <Route path="/events" element={<EventListPage />} />
            <Route path="/events/create" element={<EventCreatePage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/enter" element={<MyEventsPage />} />
            {/* 매니저 전용 라우트 */}
            <Route path="/manager/artists" element={<ArtistManagementPage />} />
            <Route path="/manager/events" element={<ManagerEventsPage />} />
            <Route path="/manager/chat" element={<ChatPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
