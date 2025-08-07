import React, { useState, useEffect, useCallback } from 'react'

// 1단계: 타입 정의 - API 응답 구조에 맞는 TypeScript 인터페이스 정의
interface ScriptItem {
  content: string // 대본 내용
  artistName: string // 아티스트명 (태희, 유진, 가을)
  artistUuid: string // 아티스트 고유 ID
}

interface ApiResponse {
  httpStatus: string // API 상태 ("OK")
  isSuccess: boolean // 성공 여부
  message: string // 응답 메시지
  code: number // 응답 코드 (200)
  result: {
    eventName: string // 이벤트명
    scripts: ScriptItem[] // 대본 배열
  }
}

// 컴포넌트 Props 타입 정의
interface ScriptSectionProps {
  eventId?: number // 이벤트 ID (optional로 변경)
  artists?: string // 아티스트명 (optional로 변경)
  authToken?: string // 인증 토큰 추가
}

const ScriptSection: React.FC<ScriptSectionProps> = ({
  eventId,
  artists,
  authToken,
}) => {
  // 토큰 가져오는 헬퍼 함수 - useCallback으로 메모이제이션
  const getAuthToken = useCallback((): string | null => {
    // 방법 1: props로 전달받은 토큰 사용
    if (authToken) {
      return authToken
    }

    // 방법 2: localStorage에서 토큰 가져오기 (일반적인 방법)
    const storedToken =
      localStorage.getItem('accessToken') || localStorage.getItem('authToken')
    if (storedToken) {
      return storedToken
    }

    // 방법 3: sessionStorage에서 토큰 가져오기
    const sessionToken =
      sessionStorage.getItem('accessToken') ||
      sessionStorage.getItem('authToken')
    if (sessionToken) {
      return sessionToken
    }

    return null
  }, [authToken]) // authToken이 변경될 때만 함수 재생성
  const [scriptData, setScriptData] = useState<ApiResponse['result'] | null>(
    null,
  )
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // 3단계: API 호출 로직 구현 - useCallback으로 메모이제이션하여 불필요한 재생성 방지
  const fetchScriptData = useCallback(async () => {
    // Props 유효성 검사 - undefined 체크
    if (!eventId || !artists) {
      console.warn('eventId 또는 artists가 정의되지 않음:', {
        eventId,
        artists,
      })
      setError('필수 파라미터가 누락되었습니다.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // 인증 토큰 가져오기
      const token = getAuthToken()
      if (!token) {
        throw new Error('인증 토큰이 없습니다. 다시 로그인해주세요.')
      }

      // URL 인코딩 처리 (한글 파라미터 대응)
      const encodedArtists = encodeURIComponent(artists)
      const apiUrl = `/api/v1/events/${eventId}/scripts?artists=${encodedArtists}`

      console.log('API 호출 URL:', apiUrl) // 디버그용 로그
      console.log('사용 토큰 (앞 20자):', token.substring(0, 20) + '...') // 토큰 확인용 로그

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain, */*',
          Authorization: `Bearer ${token}`, // Bearer 토큰 추가
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
        // 쿠키도 함께 전송 (refreshToken을 위해)
        credentials: 'include',
      })

      // HTTP 에러 체크
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('인증이 필요합니다. 로그인 후 다시 시도해주세요.')
        }
        throw new Error(`HTTP Error: ${response.status}`)
      }

      const data: ApiResponse = await response.json()

      // API 응답 성공 여부 체크
      if (!data.isSuccess) {
        throw new Error(data.message || 'API 호출 실패')
      }

      setScriptData(data.result)
    } catch (err) {
      console.error('대본 데이터 로딩 실패:', err)
      setError(
        err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.',
      )
    } finally {
      setLoading(false)
    }
  }, [eventId, artists, getAuthToken]) // getAuthToken 함수도 의존성에 추가

  // 컴포넌트 마운트 시 API 호출
  useEffect(() => {
    // Props가 유효할 때만 API 호출
    if (eventId && artists) {
      fetchScriptData()
    } else {
      // Props가 없으면 로딩 상태 해제하고 대기
      setLoading(false)
      setError(null)
      setScriptData(null)
    }

    // cleanup 함수 (메모리 누수 방지)
    return () => {
      setScriptData(null)
      setError(null)
    }
  }, [fetchScriptData, eventId, artists]) // fetchScriptData, eventId, artists 모두 감시

  // Props 대기 상태 렌더링
  const renderWaitingForPropsState = () => (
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
      이벤트 정보를 기다리는 중...
    </div>
  )
  // 4단계: UI 업데이트 - 로딩 상태 렌더링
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
          textAlign: 'center',
        }}
      >
        오류: {error}
      </div>
      <button
        onClick={fetchScriptData}
        style={{
          padding: '8px 16px',
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '12px',
        }}
      >
        다시 시도
      </button>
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

  // 대본 데이터 렌더링
  const renderScriptContent = () => {
    if (!scriptData?.scripts || scriptData.scripts.length === 0) {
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
        {/* 이벤트명 표시 (선택사항)
        {scriptData.eventName && (
          <div
            style={{
              marginBottom: '16px',
              padding: '8px',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              fontSize: '12px',
              color: '#666',
            }}
          >
            이벤트: {scriptData.eventName}
          </div>
        )} */}
        {/* 동적으로 아티스트별 대본 렌더링 */}
        {scriptData.scripts.map((script, index) => (
          <div
            key={script.artistUuid || index}
            style={{ marginBottom: '16px' }}
          >
            <div
              style={{
                fontWeight: 'bold',
                color: '#333',
                marginBottom: '8px',
                borderBottom: '1px solid #ddd',
                paddingBottom: '4px',
              }}
            >
              {script.artistName}
            </div>
            <div style={{ color: '#666' }}>
              {script.content || '대본 내용이 없습니다.'}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      data-tutorial="script-section"
      style={{
        border: '2px solid #999',
        backgroundColor: 'white',
        height: '50%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          backgroundColor: '#e9e9e9',
          padding: '8px 12px',
          borderBottom: '1px solid #999',
          fontWeight: 'bold',
          fontSize: '16px',
          textAlign: 'center',
        }}
      >
        대본
      </div>

      {/* 조건부 렌더링: 상태에 따라 적절한 UI 표시 */}
      {!eventId || !artists ? renderWaitingForPropsState() : null}
      {eventId && artists && loading && renderLoadingState()}
      {eventId && artists && error && !loading && renderErrorState()}
      {eventId && artists && !loading && !error && renderScriptContent()}
    </div>
  )
}

export default ScriptSection
