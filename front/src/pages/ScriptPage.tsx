import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { eventAPI } from '../api/event'
import { scriptAPI } from '@/api/scriptApi'
import { useAuthStore } from '@/store/useAuthStore'

// 기존 Mock 타입 제거하고 실제 API 스펙 기반 타입 사용
interface ArtistItem {
  artistUuid: string
  artistName: string
  profileImageUrl?: string
  order: number
}

interface ScriptContentMap {
  [artistUuid: string]: string
}

const ScriptPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const eventId = id ? Number(id) : undefined
  const { user } = useAuthStore()
  const [eventName, setEventName] = useState<string>('')
  const [artists, setArtists] = useState<ArtistItem[]>([])
  const [activeArtistUuid, setActiveArtistUuid] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [scripts, setScripts] = useState<ScriptContentMap>({})
  const [isEditing, setIsEditing] = useState(false)
  const [chatMessages, setChatMessages] = useState<{ [artistUuid: string]: Array<{ type: 'user' | 'ai', content: string }> }>({})
  const [chatInput, setChatInput] = useState<{ [artistUuid: string]: string }>({})

  const ensureScriptExists = async (artistUuid: string) => {
    if (!eventId) return
    const existRes = await scriptAPI.checkArtistScriptExist(eventId, artistUuid)
    if (!existRes.isSuccess) throw new Error(existRes.message || '존재 여부 확인 실패')
    if (!existRes.result) {
      const createRes = await scriptAPI.createArtistScript(eventId, artistUuid)
      if (!createRes.isSuccess) throw new Error(createRes.message || '대본 생성 실패')
      try {
        const refresh = await scriptAPI.getEventScripts(eventId)
        if (refresh.isSuccess) {
          const map: ScriptContentMap = {}
          refresh.result.scripts.forEach((s) => { map[s.artistUuid] = s.content ?? '' })
          setScripts(map)
        }
      } catch {}
    }
  }

  const handleSelectArtist = async (artistUuid: string) => {
    setActiveArtistUuid(artistUuid)
    const el = document.getElementById(`artist-${artistUuid}`)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
    try {
      await ensureScriptExists(artistUuid)
    } catch (e) {
      console.error(e)
      setError('대본 초기화 중 오류가 발생했습니다.')
    }
  }

  // 페이지 초기 데이터 로딩
  useEffect(() => {
    const load = async () => {
      if (!eventId) return
      try {
        setLoading(true)
        setError(null)
        // 이벤트 이름
        const eventDetail = await eventAPI.getEvent(String(eventId))
        setEventName(eventDetail.result.name)
        // 아티스트 목록
        const artistsRes = await eventAPI.getEventArtists(String(eventId))
        const sorted = [...(artistsRes.result || [])].sort((a, b) => a.order - b.order)
        setArtists(sorted)
        // 대본 목록
        const scriptsRes = await scriptAPI.getEventScripts(eventId)
        if (!scriptsRes.isSuccess) throw new Error(scriptsRes.message || '대본 조회 실패')
        const map: ScriptContentMap = {}
        scriptsRes.result.scripts.forEach((s) => { map[s.artistUuid] = s.content ?? '' })
        setScripts(map)
        // 기본 선택 및 채팅 초기화
        if (sorted.length > 0) {
          setActiveArtistUuid(sorted[0].artistUuid)
          const chatInit: { [k: string]: Array<{ type: 'user' | 'ai'; content: string }> } = {}
          const inputInit: { [k: string]: string } = {}
          sorted.forEach((a) => {
            chatInit[a.artistUuid] = [{ type: 'ai', content: "대본 작성을 도와드릴게요. 원하는 키워드를 적어주세요." }]
            inputInit[a.artistUuid] = ''
          })
          setChatMessages(chatInit)
          setChatInput(inputInit)
        }
      } catch (err) {
        console.error('대본 페이지 초기화 실패:', err)
        setError('대본 정보를 불러오는데 실패했습니다.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [eventId])

  const handleScriptChange = (artistUuid: string, newScript: string) => {
    setScripts(prev => ({ ...prev, [artistUuid]: newScript }))
  }

  const handleSaveScript = async (artistUuid: string) => {
    if (!eventId) return
    try {
      // 존재 여부 확인 후 필요 시 생성
      const existRes = await scriptAPI.checkArtistScriptExist(eventId, artistUuid)
      if (!existRes.isSuccess) throw new Error(existRes.message || '존재 여부 확인 실패')
      if (!existRes.result) {
        const createRes = await scriptAPI.createArtistScript(eventId, artistUuid)
        if (!createRes.isSuccess) throw new Error(createRes.message || '대본 생성 실패')
      }

      const content = scripts[artistUuid] ?? ''
      const res = await scriptAPI.updateArtistScript(eventId, { artistUuid, content })
      if (!res.isSuccess) throw new Error(res.message || '대본 저장 실패')
      setIsEditing(false)
    } catch (err) {
      console.error('스크립트 저장 에러:', err)
      setError('대본 저장 중 오류가 발생했습니다.')
    }
  }

  const handleChatInputChange = (artistUuid: string, value: string) => {
    setChatInput(prev => ({ ...prev, [artistUuid]: value }))
  }

  const handleSendMessage = async (artistUuid: string) => {
    const message = chatInput[artistUuid]
    if (!message.trim()) return

    // 사용자 정보 확인
    if (!user?.uuid) {
      console.error('사용자 UUID가 없습니다.')
      setError('사용자 정보를 찾을 수 없습니다.')
      return
    }

    // 사용자 메시지 추가
    setChatMessages(prev => ({ ...prev, [artistUuid]: [...(prev[artistUuid] || []), { type: 'user', content: message }] }))

    // 입력창 초기화
    setChatInput(prev => ({ ...prev, [artistUuid]: '' }))

    try {
      // 스크립트 어시스턴트 API 호출
      const response = await scriptAPI.getScriptAssistant({
        fanUuid: user.uuid,
        artistUuid: artistUuid,
        question: message
      })

      if (response.isSuccess) {
        // AI 응답 추가
        setChatMessages(prev => ({ 
          ...prev, 
          [artistUuid]: [...(prev[artistUuid] || []), { type: 'ai', content: response.result }] 
        }))
      } else {
        // API 에러 처리
        console.error('스크립트 어시스턴트 API 에러:', response.message)
        setChatMessages(prev => ({ 
          ...prev, 
          [artistUuid]: [...(prev[artistUuid] || []), { type: 'ai', content: '죄송합니다. 응답을 생성하는 중 오류가 발생했습니다.' }] 
        }))
      }
    } catch (error) {
      console.error('스크립트 어시스턴트 요청 실패:', error)
      setChatMessages(prev => ({ 
        ...prev, 
        [artistUuid]: [...(prev[artistUuid] || []), { type: 'ai', content: '죄송합니다. 네트워크 오류가 발생했습니다.' }] 
      }))
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pt-nav flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pt-nav flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            오류가 발생했습니다
          </h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
          >
            다시 시도
          </button>
        </div>
      </div>
    )
  }

  // 아티스트 목록이 비어있는 경우 (이벤트/권한 문제 등)
  if (!artists || artists.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pt-nav flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">참여 아티스트 정보를 불러오지 못했습니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pt-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 브레드크럼 */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-600">
            <li>
              <Link to="/enter" className="hover:text-purple-600 transition-colors">
                내 이벤트
              </Link>
            </li>
            <li>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </li>
            <li className="text-gray-900 font-medium">{eventName || `이벤트 #${eventId}`}</li>
          </ol>
        </nav>

        {/* 스크립트 타이틀 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{eventName || '대본 작성'}</h1>
          <p className="text-gray-600 mb-2">아티스트별 대본 작성</p>
        </div>

        {/* 메인 콘텐츠 영역 */}
        <div className="flex gap-8">
          {/* 좌측 멤버 인덱스 */}
          <div className="w-48 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">아티스트별 대본</h2>
              <div className="flex flex-col gap-2">
                {artists.map((artist) => (
                  <button
                    key={artist.artistUuid}
                    onClick={() => handleSelectArtist(artist.artistUuid)}
                    className={`text-left p-3 rounded-lg transition-all duration-200 ${
                      activeArtistUuid === artist.artistUuid
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                        <img
                          src={artist.profileImageUrl || `https://picsum.photos/32/32?random=${artist.artistUuid}`}
                          alt={artist.artistName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="font-medium">{artist.artistName}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 우측 대본 작성 영역 */}
          <div className="flex-1">
            {artists.map((artist) => (
              <div key={artist.artistUuid} id={`artist-${artist.artistUuid}`} className="mb-12">
                {/* 멤버 프로필 */}
                <div className="flex items-center mb-6">
                  <div className="w-16 h-16 rounded-full overflow-hidden mr-4">
                    <img
                      src={artist.profileImageUrl || `https://picsum.photos/64/64?random=${artist.artistUuid}`}
                      alt={artist.artistName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{artist.artistName}</h3>
                    <p className="text-gray-600">대본 작성</p>
                  </div>
                </div>

                {/* 대본과 챗봇 분리된 레이아웃 */}
                <div className="flex gap-8">
                  {/* 왼쪽: 대본 섹션 */}
                  <div className="flex-1">
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-900">
                          대본 작성
                        </h4>
                        {isEditing ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => setIsEditing(false)}
                              className="px-4 py-2 text-gray-600 bg-gray-200 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                            >
                              취소
                            </button>
                            <button
                              onClick={() => handleSaveScript(artist.artistUuid)}
                              className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
                            >
                              저장
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setIsEditing(true)}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
                          >
                            수정
                          </button>
                        )}
                      </div>

                      <textarea
                        value={scripts[artist.artistUuid] || ''}
                        onChange={(e) => handleScriptChange(artist.artistUuid, e.target.value)}
                        disabled={!isEditing}
                        className="w-full h-96 p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                        placeholder="대본을 입력하세요..."
                      />
                    </div>
                  </div>

                  {/* 오른쪽: 챗봇 섹션 */}
                  <div className="w-96">
                    <div className="bg-white rounded-lg border border-gray-200 p-6 h-[500px] flex flex-col">
                      <div className="flex items-center mb-4">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mr-3">
                          <svg
                            className="w-5 h-5 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                            />
                          </svg>
                        </div>
                        <span className="font-medium text-gray-900">
                          AI 어시스턴트
                        </span>
                      </div>

                                             {/* 대화창 */}
                       <div className="flex-1 space-y-3 overflow-y-auto mb-4">
                         {chatMessages[artist.artistUuid]?.map((msg, index) => (
                           <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                             <div className={`max-w-[280px] p-3 rounded-lg break-words text-left ${
                               msg.type === 'user' 
                                 ? 'bg-purple-600 text-white rounded-br-md' 
                                 : 'bg-gray-100 text-gray-800 rounded-bl-md border border-gray-200'
                             }`}>
                               <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                 {msg.content}
                               </div>
                             </div>
                           </div>
                         ))}
                       </div>

                      {/* 입력창 */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={chatInput[artist.artistUuid] || ''}
                          onChange={(e) => handleChatInputChange(artist.artistUuid, e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSendMessage(artist.artistUuid)
                            }
                          }}
                          className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          placeholder="메시지 입력..."
                        />
                        <button
                          onClick={() => handleSendMessage(artist.artistUuid)}
                          className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScriptPage
