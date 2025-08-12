import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { eventAPI } from '../api/event'
import type { Member } from '../types/photobook'

interface ScriptData {
  id: string
  eventTitle: string
  eventDate: string
  members: Member[]
}

interface ScriptContent {
  [memberId: string]: string
}

const ScriptPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [scriptData, setScriptData] = useState<ScriptData | null>(null)
  const [activeMember, setActiveMember] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [scripts, setScripts] = useState<ScriptContent>({})
  const [isEditing, setIsEditing] = useState(false)
  const [chatMessages, setChatMessages] = useState<{
    [memberId: string]: Array<{ type: 'user' | 'ai'; content: string }>
  }>({})
  const [chatInput, setChatInput] = useState<{ [memberId: string]: string }>({})

  // 실제 API 호출로 스크립트 정보 가져오기
  useEffect(() => {
    const fetchScriptData = async () => {
      if (!id) return

      try {
        setLoading(true)
        setError(null)
        // TODO: 실제 스크립트 API로 변경 필요
        const response = await eventAPI.getArchiveDetail(Number(id)) // 임시로 아카이브 API 사용

        if (response.success) {
          // API 응답을 ScriptData 형태로 변환
          const archiveData = response.data
          const scriptData: ScriptData = {
            id: archiveData.id,
            eventTitle: archiveData.title,
            eventDate: archiveData.releaseDate || '2024-01-01',
            members: archiveData.members
              ? (archiveData.members as unknown as string[]).map(
                  (memberId: string) => ({
                    id: memberId,
                    name: memberId,
                    photos: [],
                  }),
                )
              : [],
          }

          setScriptData(scriptData)

          // 초기 스크립트 데이터 설정
          const initialScripts: ScriptContent = {}
          const initialChatMessages: {
            [memberId: string]: Array<{ type: 'user' | 'ai'; content: string }>
          } = {}
          const initialChatInput: { [memberId: string]: string } = {}

          scriptData.members.forEach((member) => {
            initialScripts[member.id] =
              `안녕하세요! ${member.name}입니다.\n\n오늘은 특별한 순간을 함께 나누게 되어서 정말 기쁩니다.\n\n여러분과 함께하는 이 시간이 정말 소중하고 의미있는 시간이 될 것 같아요.\n\n앞으로도 더 좋은 모습으로 찾아뵙겠습니다. 감사합니다!`
            initialChatMessages[member.id] = [
              {
                type: 'ai',
                content: `안녕하세요! ${member.name}님의 대본 작성을 도와드릴게요. 어떤 내용을 추가하거나 수정하고 싶으신가요?`,
              },
            ]
            initialChatInput[member.id] = ''
          })
          setScripts(initialScripts)
          setChatMessages(initialChatMessages)
          setChatInput(initialChatInput)

          // 첫 번째 멤버를 기본 선택
          if (scriptData.members.length > 0) {
            setActiveMember(scriptData.members[0].id)
          }
        } else {
          setError('스크립트 정보를 불러오는데 실패했습니다.')
        }
      } catch (err) {
        console.error('스크립트 로딩 에러:', err)
        setError('스크립트 정보를 불러오는데 실패했습니다.')
      } finally {
        setLoading(false)
      }
    }

    fetchScriptData()
  }, [id])

  const handleScriptChange = (memberId: string, newScript: string) => {
    setScripts((prev) => ({
      ...prev,
      [memberId]: newScript,
    }))
  }

  const handleSaveScript = async (memberId: string) => {
    try {
      // TODO: 실제 API 호출로 스크립트 저장
      console.log('스크립트 저장:', { memberId, script: scripts[memberId] })
      setIsEditing(false)
    } catch (err) {
      console.error('스크립트 저장 에러:', err)
    }
  }

  const handleChatInputChange = (memberId: string, value: string) => {
    setChatInput((prev) => ({
      ...prev,
      [memberId]: value,
    }))
  }

  const handleSendMessage = (memberId: string) => {
    const message = chatInput[memberId]
    if (!message.trim()) return

    // 사용자 메시지 추가
    setChatMessages((prev) => ({
      ...prev,
      [memberId]: [
        ...(prev[memberId] || []),
        { type: 'user', content: message },
      ],
    }))

    // 입력창 초기화
    setChatInput((prev) => ({
      ...prev,
      [memberId]: '',
    }))

    // TODO: 실제 AI 응답 로직 구현
    setTimeout(() => {
      setChatMessages((prev) => ({
        ...prev,
        [memberId]: [
          ...(prev[memberId] || []),
          { type: 'ai', content: 'AI 응답이 여기에 표시됩니다.' },
        ],
      }))
    }, 1000)
  }

  const scrollToMember = (memberId: string) => {
    setActiveMember(memberId)
    const element = document.getElementById(`member-${memberId}`)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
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

  if (!scriptData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 pt-nav flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">스크립트를 찾을 수 없습니다.</p>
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
              <Link
                to="/archive"
                className="hover:text-purple-600 transition-colors"
              >
                아카이브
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
            <li className="text-gray-900 font-medium">
              {scriptData.eventTitle}
            </li>
          </ol>
        </nav>

        {/* 스크립트 타이틀 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {scriptData.eventTitle}
          </h1>
          <p className="text-gray-600 mb-2">멤버별 대본 작성</p>
          <p className="text-sm text-gray-500">{scriptData.eventDate}</p>
        </div>

        {/* 메인 콘텐츠 영역 */}
        <div className="flex gap-8">
          {/* 좌측 멤버 인덱스 */}
          <div className="w-48 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                멤버별 대본
              </h2>
              <div className="flex flex-col gap-2">
                {scriptData.members?.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => scrollToMember(member.id)}
                    className={`text-left p-3 rounded-lg transition-all duration-200 ${
                      activeMember === member.id
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium">{member.name}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 우측 대본 작성 영역 */}
          <div className="flex-1">
            {scriptData.members?.map((member) => (
              <div key={member.id} id={`member-${member.id}`} className="mb-12">
                {/* 멤버 프로필 */}
                <div className="flex items-center mb-6">
                  <div className="w-16 h-16 rounded-full overflow-hidden mr-4">
                    <img
                      src={`https://picsum.photos/64/64?random=${member.id}`}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {member.name}
                    </h3>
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
                              onClick={() => handleSaveScript(member.id)}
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
                        value={scripts[member.id] || ''}
                        onChange={(e) =>
                          handleScriptChange(member.id, e.target.value)
                        }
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
                        {chatMessages[member.id]?.map((msg, index) => (
                          <div
                            key={index}
                            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-xs p-3 rounded-lg ${msg.type === 'user' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-800'}`}
                            >
                              {msg.content}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* 입력창 */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={chatInput[member.id] || ''}
                          onChange={(e) =>
                            handleChatInputChange(member.id, e.target.value)
                          }
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSendMessage(member.id)
                            }
                          }}
                          className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          placeholder="메시지 입력..."
                        />
                        <button
                          onClick={() => handleSendMessage(member.id)}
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
