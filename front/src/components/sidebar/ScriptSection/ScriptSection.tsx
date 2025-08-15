import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useScript } from '../../../hooks/useScript'

import { eventAPI } from '../../../api/event'
import { getNameByUuid } from '../../../api/auth'

// 아티스트 정보 타입
interface ArtistInfo {
  artistUuid: string
  artistName: string
  profileImageUrl?: string
  order: number
}

// 컴포넌트 Props 타입 정의
interface ScriptSectionProps {
  eventId?: number
  currentArtistUuid?: string
}

const ScriptSection: React.FC<ScriptSectionProps> = ({
  eventId,
  currentArtistUuid,
}) => {
  const location = useLocation()

  
  // 현재 페이지가 영상통화인지 대기실인지 확인
  const isVideoRoom = location.pathname.startsWith('/video-room') || 
                     location.pathname.startsWith('/artist-video-room')
  const isWaitingRoom = location.pathname.startsWith('/waiting-room')
  
  // 대본 훅 사용 - 대기실에서는 currentArtistUuid를 전달하지 않음
  const {
    scripts,
    currentScript,
    loading,
    error,
    updateScript,
    isEditing,
    setIsEditing,
  } = useScript(eventId, isVideoRoom ? currentArtistUuid : undefined)

  // 디버깅을 위한 로그
  useEffect(() => {
    console.log('ScriptSection - 대본 상태 업데이트:', {
      eventId,
      currentArtistUuid,
      isVideoRoom,
      isWaitingRoom,
      scriptsCount: scripts?.length,
      currentScript: currentScript?.artistUuid,
      loading,
      error
    })
    
    // 유효하지 않은 UUID 경고 및 정리
    if (currentArtistUuid) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (!uuidRegex.test(currentArtistUuid)) {
        console.warn('ScriptSection - 유효하지 않은 artistUuid 발견:', currentArtistUuid)
        // 🆕 유효하지 않은 UUID 제거
        sessionStorage.removeItem('currentArtistUuid')
        console.warn('ScriptSection - 세션 스토리지에서 유효하지 않은 UUID 제거됨')
      }
    }
  }, [eventId, currentArtistUuid, isVideoRoom, isWaitingRoom, scripts, currentScript, loading, error])

  // 아티스트 정보 상태
  const [artists, setArtists] = useState<ArtistInfo[]>([])
  const [artistsLoading, setArtistsLoading] = useState(false)

  // 아티스트 이름 캐싱
  const [artistNameCache, setArtistNameCache] = useState<Record<string, string>>({})
  const [loadingNames, setLoadingNames] = useState<Set<string>>(new Set())

  // 수정 중인 대본 내용
  const [editingContent, setEditingContent] = useState('')
  const [editingArtistUuid, setEditingArtistUuid] = useState<string | null>(null)

  // 영상통화에서 선택된 아티스트 탭
  const [selectedArtistUuid, setSelectedArtistUuid] = useState<string | null>(null)

  // 대기실에서 아티스트 정보 로드
  const loadArtists = async () => {
    if (!eventId || !isWaitingRoom) return

    try {
      setArtistsLoading(true)
      const response = await eventAPI.getEventArtists(String(eventId))
      const sorted = [...(response.result || [])].sort((a, b) => a.order - b.order)
      setArtists(sorted)
    } catch (err) {
      console.error('아티스트 정보 로드 실패:', err)
    } finally {
      setArtistsLoading(false)
    }
  }

  // UUID로 아티스트 이름 조회하는 함수
  const fetchArtistNameByUuid = async (uuid: string) => {
    if (artistNameCache[uuid] || loadingNames.has(uuid)) return;
    
    console.log('아티스트 이름 조회 시작:', uuid);
    setLoadingNames(prev => new Set(prev).add(uuid));
    try {
      const name = await getNameByUuid(uuid);
      console.log('아티스트 이름 조회 성공:', uuid, '->', name);
      setArtistNameCache(prev => ({ ...prev, [uuid]: name }));
    } catch (error) {
      console.error('아티스트 이름 조회 실패:', error);
      // 에러 시 기본 이름 사용
      setArtistNameCache(prev => ({ ...prev, [uuid]: `아티스트 ${uuid.substring(0, 8)}` }));
    } finally {
      setLoadingNames(prev => {
        const newSet = new Set(prev);
        newSet.delete(uuid);
        return newSet;
      });
    }
  };

  // 아티스트 이름 가져오기
  const getArtistName = (artistUuid: string): string => {
    // 먼저 artists 배열에서 찾기 (대기실에서 로드된 정보)
    const artist = artists.find(a => a.artistUuid === artistUuid)
    if (artist?.artistName) {
      return artist.artistName;
    }
    
    // 캐시에서 찾기
    if (artistNameCache[artistUuid]) {
      return artistNameCache[artistUuid];
    }
    
    // 이름이 캐시에 없으면 조회
    if (!loadingNames.has(artistUuid)) {
      fetchArtistNameByUuid(artistUuid);
    }
    
    // 기본값 반환
    return `아티스트 ${artistUuid.substring(0, 8)}`;
  }

  // 수정 모드 시작
  const startEditing = (script: { artistUuid: string; content: string }) => {
    setEditingContent(script.content)
    setEditingArtistUuid(script.artistUuid)
    setIsEditing(true)
  }

  // 수정 취소
  const cancelEditing = () => {
    setEditingContent('')
    setEditingArtistUuid(null)
    setIsEditing(false)
  }

  // 수정 저장
  const saveEditing = async () => {
    if (editingArtistUuid && eventId) {
      await updateScript(editingArtistUuid, editingContent)
      cancelEditing()
    }
  }

  // 대기실에서 아티스트 정보 로드
  useEffect(() => {
    if (isWaitingRoom && eventId) {
      loadArtists()
    }
  }, [eventId, isWaitingRoom])

  // 영상통화에서 현재 아티스트 UUID 설정
  useEffect(() => {
    if (isVideoRoom && currentArtistUuid) {
      console.log('ScriptSection - 아티스트 UUID 변경:', currentArtistUuid)
      setSelectedArtistUuid(currentArtistUuid)
      
      // 아티스트 UUID가 변경되면 해당 아티스트의 이름도 조회
      if (!artistNameCache[currentArtistUuid] && !loadingNames.has(currentArtistUuid)) {
        fetchArtistNameByUuid(currentArtistUuid)
      }
    }
  }, [isVideoRoom, currentArtistUuid, artistNameCache, loadingNames])

  // 아티스트 탭이 로드될 때 현재 아티스트 탭 자동 선택
  useEffect(() => {
    if (isVideoRoom && scripts && scripts.length > 0 && currentArtistUuid) {
      const hasCurrentArtistScript = scripts.some(script => script.artistUuid === currentArtistUuid)
      if (hasCurrentArtistScript && selectedArtistUuid !== currentArtistUuid) {
        console.log('ScriptSection - 현재 아티스트 탭 자동 선택:', currentArtistUuid)
        setSelectedArtistUuid(currentArtistUuid)
      }
    }
  }, [isVideoRoom, scripts, currentArtistUuid, selectedArtistUuid])

  // 대본이 로드될 때 아티스트 이름 조회
  useEffect(() => {
    if (scripts && scripts.length > 0) {
      scripts.forEach(script => {
        if (script.artistUuid && !artistNameCache[script.artistUuid] && !loadingNames.has(script.artistUuid)) {
          fetchArtistNameByUuid(script.artistUuid);
        }
      });
    }
  }, [scripts, artistNameCache, loadingNames]);

  // 로딩 상태 렌더링
  const renderLoadingState = () => (
    <div
      style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '14px',
        color: '#666',
      }}
    >
      대본을 불러오는 중...
    </div>
  )

  // 에러 상태 렌더링
  const renderErrorState = () => (
    <div
      style={{
        flex: 1,
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          fontSize: '14px',
          color: '#d32f2f',
          marginBottom: '12px',
          textAlign: 'left',
        }}
      >
        오류: {error}
      </div>
    </div>
  )

  // 빈 데이터 상태 렌더링
  const renderEmptyState = () => (
    <div
      style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '14px',
        color: '#666',
      }}
    >
      표시할 대본이 없습니다.
    </div>
  )

  // 대기실에서 모든 아티스트 대본 렌더링
  const renderWaitingRoomScripts = () => {
    if (!scripts || scripts.length === 0) {
      return renderEmptyState()
    }

    return (
      <div
        style={{
          flex: 1,
          padding: '12px',
          overflowY: 'auto',
          fontSize: '14px',
          lineHeight: '1.5',
        }}
      >
        {scripts.map((script, index) => (
          <div
            key={script.artistUuid || index}
            style={{ 
              marginBottom: '12px',
              padding: '16px',
              border: '1px solid #562F54',
              borderRadius: '6px',
              backgroundColor: '#fafbfc'
            }}
          >
            <div
              style={{
                fontWeight: '600',
                color: '#24292f',
                marginBottom: '12px',
                borderBottom: '1px solid #562F54',
                paddingBottom: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '13px',
              }}
            >
              <span>{loadingNames.has(script.artistUuid) ? '로딩 중...' : getArtistName(script.artistUuid)}</span>
              {!isEditing && (
                <button
                  onClick={() => startEditing(script)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#562F54'
                    e.currentTarget.style.borderColor = '#562F54'
                    e.currentTarget.style.color = '#ffffff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)'
                    e.currentTarget.style.borderColor = '#562F54'
                    e.currentTarget.style.color = '#562F54'
                  }}
                  style={{
                    ...baseButtonStyle,
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    color: '#562F54',
                    borderColor: '#562F54',
                    fontSize: '10px',
                    padding: '6px 12px',
                    textTransform: 'none',
                  }}
                >
                  수정
                </button>
              )}
            </div>
            
            {isEditing && editingArtistUuid === script.artistUuid ? (
              <div>
                <textarea
                  value={editingContent}
                  onChange={(e) => setEditingContent(e.target.value)}
                  style={{
                    width: '100%',
                    minHeight: '100px',
                    padding: '12px',
                    border: '1px solid #562F54',
                    borderRadius: '6px',
                    fontSize: '13px',
                    resize: 'vertical',
                    backgroundColor: '#ffffff',
                    outline: 'none',
                    fontFamily: 'inherit',
                  }}
                />
                <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                  <button
                    onClick={saveEditing}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#10b981'
                      e.currentTarget.style.color = '#ffffff'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)'
                      e.currentTarget.style.color = '#10b981'
                    }}
                    style={{
                      ...baseButtonStyle,
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      color: '#10b981',
                      borderColor: '#10b981',
                      fontSize: '10px',
                      padding: '6px 12px',
                      textTransform: 'none',
                    }}
                  >
                    저장
                  </button>
                  <button
                    onClick={cancelEditing}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#ef4444'
                      e.currentTarget.style.color = '#ffffff'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)'
                      e.currentTarget.style.color = '#ef4444'
                    }}
                    style={{
                      ...baseButtonStyle,
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      color: '#ef4444',
                      borderColor: '#ef4444',
                      fontSize: '10px',
                      padding: '6px 12px',
                      textTransform: 'none',
                    }}
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ color: '#656d76', fontSize: '13px', lineHeight: '1.5', textAlign: 'left' }}>
                {script.content || '대본 내용이 없습니다.'}
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  // 영상통화에서 아티스트 탭 렌더링
  const renderArtistTabs = () => {
    if (!scripts || scripts.length === 0) {
      return renderEmptyState()
    }

    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 아티스트 탭 */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid #562F54',
            backgroundColor: '#f6f8fa',
            overflowX: 'auto',
            minHeight: '44px',
          }}
        >
          {scripts.map((script) => (
            <button
              key={script.artistUuid}
              onClick={() => setSelectedArtistUuid(script.artistUuid)}
              style={{
                padding: '10px 16px',
                border: 'none',
                backgroundColor: selectedArtistUuid === script.artistUuid ? '#562F54' : 'transparent',
                color: selectedArtistUuid === script.artistUuid ? '#ffffff' : '#656d76',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: selectedArtistUuid === script.artistUuid ? '600' : '500',
                whiteSpace: 'nowrap',
                minWidth: '90px',
                borderRight: '1px solid #562F54',
                transition: 'all 0.15s ease',
                letterSpacing: '0.2px',
              }}
            >
              {loadingNames.has(script.artistUuid) ? '로딩 중...' : getArtistName(script.artistUuid)}
            </button>
          ))}
        </div>

        {/* 선택된 아티스트의 대본 내용 */}
        <div
          style={{
            flex: 1,
            padding: '20px',
            overflowY: 'auto',
            fontSize: '13px',
            lineHeight: '1.6',
            backgroundColor: '#ffffff',
          }}
        >
          {selectedArtistUuid && (
            <div>
              <div
                style={{
                  fontWeight: '600',
                  color: '#24292f',
                  marginBottom: '16px',
                  fontSize: '14px',
                  borderBottom: '2px solid #562F54',
                  paddingBottom: '10px',
                  letterSpacing: '0.3px',
                }}
              >
                {loadingNames.has(selectedArtistUuid) ? '로딩 중...' : getArtistName(selectedArtistUuid)} 대본
              </div>
              <div
                style={{
                  color: '#656d76',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  padding: '16px',
                  backgroundColor: '#f6f8fa',
                  borderRadius: '6px',
                  border: '1px solid #562F54',
                  minHeight: '120px',
                  lineHeight: '1.6',
                  textAlign: 'left',
                }}
              >
                {scripts.find(s => s.artistUuid === selectedArtistUuid)?.content || '대본 내용이 없습니다.'}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // 영상통화에서 현재 아티스트 대본 렌더링 (기존 방식 - 단일 아티스트)
  const renderVideoRoomScript = () => {
    if (!currentScript) {
      return renderEmptyState()
    }

    return (
      <div
        style={{
          flex: 1,
          padding: '16px',
          overflowY: 'auto',
          fontSize: '14px',
          lineHeight: '1.6',
        }}
      >
        <div
          style={{
            padding: '16px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            backgroundColor: '#fafafa',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          <div
            style={{
              fontWeight: 'bold',
              color: '#333',
              marginBottom: '12px',
              fontSize: '16px',
              borderBottom: '2px solid #1976d2',
              paddingBottom: '8px',
            }}
          >
            {loadingNames.has(currentScript.artistUuid) ? '로딩 중...' : getArtistName(currentScript.artistUuid)} 대본
          </div>
          <div
            style={{
              color: '#444',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              padding: '12px',
              backgroundColor: 'white',
              borderRadius: '6px',
              border: '1px solid #e0e0e0',
              minHeight: '100px',
              textAlign: 'left',
            }}
          >
            {currentScript.content || '대본 내용이 없습니다.'}
          </div>
        </div>
      </div>
    )
  }

  // 공통 버튼 스타일 (ControlBar와 동일)
  const baseButtonStyle: React.CSSProperties = {
    border: '1px solid #e5e7eb',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '500',
    transition: 'all 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    letterSpacing: '0.3px',
    textTransform: 'uppercase',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
  }

  return (
    <div
      data-tutorial="script-section"
      style={{
        border: '1px solid #562F54',
        backgroundColor: '#ffffff',
        borderRadius: '6px',
        height: '50%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(86, 47, 84, 0.15)',
          padding: '12px 16px',
          borderBottom: '1px solid #562F54',
          fontWeight: '600',
          fontSize: '14px',
          color: '#24292f',
          letterSpacing: '0.3px',
        }}
      >
        {isVideoRoom ? '대본' : '대본 관리'}
      </div>

      {/* 조건부 렌더링: 상태에 따라 적절한 UI 표시 */}
      {(loading || artistsLoading) && renderLoadingState()}
      {error && !loading && renderErrorState()}
      {!loading && !error && isWaitingRoom && renderWaitingRoomScripts()}
      {!loading && !error && isVideoRoom && scripts && scripts.length > 1 && renderArtistTabs()}
      {!loading && !error && isVideoRoom && (!scripts || scripts.length <= 1) && renderVideoRoomScript()}
    </div>
  )
}

export default ScriptSection
