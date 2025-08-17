import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navigation from '@/components/Navigation'
import HomePage from '@/pages/HomePage3'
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
import MyEventsPage from './pages/events/MyEventsPage'
import ChatPage from './pages/ChatPage'
import FakeMainPage from './pages/FakeMainPage'
import FakeTicketPage from './pages/FakeTicketPage'
import FirstFakePage from './pages/1stFakePage'
import NewMainSection from './components/NewMainSection'
import './App.css'

// Router 내부에서 useLocation을 사용하는 컴포넌트
function AppContent() {
  const location = useLocation()

  const hideNavigationPaths = [
    '/login',
    '/signup',
    '/waiting-room/:eventId',
    '/video-room',
    '/artist-video-room/:eventId',
    '/fake-main',
    '/fake-ticket',
    '/1st-fake',
    '/new-main',
  ]
  const shouldHideNavigation = hideNavigationPaths.includes(location.pathname)

  return (
    <div className="App">
      {!shouldHideNavigation && <Navigation />}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/fake-main" element={<FakeMainPage />} />
          <Route path="/fake-ticket" element={<FakeTicketPage />} />
          <Route path="/1st-fake" element={<FirstFakePage />} />
          <Route path="/new-main" element={<NewMainSection />} />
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
          <Route path="/video-room/:eventId" element={<VideoRoomPage />} />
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

      {/* Toast 컨테이너 추가 */}
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        containerStyle={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999
        }}
        toastOptions={{
          // 기본 설정
          duration: 4500,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '8px',
            padding: '20px 24px',
            fontSize: '16px',
            fontWeight: '500',
            minHeight: '80px',
          },
          // 성공 토스트
          success: {
            duration: 4500,
            style: {
              background: '#10B981',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#10B981',
            },
          },
          // 에러 토스트
          error: {
            duration: 6000,
            style: {
              background: '#EF4444',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#EF4444',
            },
          },
          // 로딩 토스트
          loading: {
            style: {
              background: '#3B82F6',
            },
          },
        }}
      />
    </div>
  )
}

// 최상위 App 컴포넌트
function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
