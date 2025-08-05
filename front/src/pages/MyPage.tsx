import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { extractRoleFromToken, isTokenValid } from '@/utils/jwt'
import MyPageLayout from '@/components/mypage/MyPageLayout'
import CommonFields from '@/components/mypage/CommonFields'
import FanFields from '@/components/mypage/FanFields'
import ManagerFields from '@/components/mypage/ManagerFields'
import ArtistFields from '@/components/mypage/ArtistFields'
import PasswordChangeModal from '@/components/mypage/PasswordChangeModal'
import SubmitButton from '@/components/forms/SubmitButton'
import ErrorMessage from '@/components/forms/ErrorMessage'
import type { MyPageData, MyPageUpdateRequest, PasswordChangeRequest } from '@/types/auth'
// import { getMyPageData, updateMyPageData, changePassword } from '@/api/auth'

// 임시 데이터 (API 연동 전까지 사용)
const getMockMyPageData = (role: string): MyPageData => {
  const baseData = {
    name: '홍길동',
    nickname: '길동이',
    email: 'hong@example.com',
    role
  }

  switch (role) {
    case 'FAN':
      return {
        ...baseData,
        language: 'ko',
        birthDate: '1990-01-01',
        phone: '010-1234-5678'
      }
    case 'MANAGER':
      return {
        ...baseData,
        groupName: '샤이니',
        groupImage: '/api/images/group-shinee.jpg'
      }
    case 'ARTIST':
      return {
        ...baseData,
        artistGroupName: '샤이니',
        artistImage: '/api/images/artist-shinee.jpg'
      }
    default:
      return baseData
  }
}

const MyPage: React.FC = () => {
  const navigate = useNavigate()
  const { token, isAuthenticated, logout } = useAuthStore()
  
  const [isLoading, setIsLoading] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [nicknameCheckResult, setNicknameCheckResult] = useState<{
    available: boolean
    message?: string
  } | null>(null)
  
  // 사용자 역할 추출 및 토큰 유효성 검사
  const getUserRole = useCallback(() => {
    if (!token) {
      console.log('토큰이 없습니다.')
      return null
    }

    // 토큰 유효성 검사
    if (!isTokenValid(token)) {
      console.log('토큰이 만료되었습니다.')
      return null
    }

    const role = extractRoleFromToken(token)
    console.log('추출된 역할:', role)
    return role
  }, [token])

  const userRole = getUserRole()
  
  // 마이페이지 데이터 상태
  const [myPageData, setMyPageData] = useState<MyPageData | null>(null)
  const [formData, setFormData] = useState<MyPageUpdateRequest>({})
  const [formErrors, setFormErrors] = useState<Record<string, string | undefined>>({})

  // 초기 데이터 로드
  useEffect(() => {
    console.log('마이페이지 로드 - 인증 상태:', { isAuthenticated, token: !!token })
    
    if (!isAuthenticated || !token) {
      console.log('인증되지 않은 상태 - 로그인 페이지로 이동')
      navigate('/login')
      return
    }

    if (!userRole) {
      console.log('역할을 추출할 수 없음 - 로그아웃 후 로그인 페이지로 이동')
      logout()
      navigate('/login')
      return
    }

    const loadMyPageData = async () => {
      try {
        setIsLoading(true)
        
        // API 연동 시 실제 API 호출로 변경
        // const data = await getMyPageData()
        
        // 임시로 목 데이터 사용
        const mockData = getMockMyPageData(userRole)
        setMyPageData(mockData)
        
        // 폼 데이터 초기화
        setFormData({
          nickname: mockData.nickname,
          email: mockData.email,
          language: mockData.language,
          groupName: mockData.groupName || mockData.artistGroupName
        })
      } catch (err) {
        setError('마이페이지 정보를 불러오는데 실패했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    loadMyPageData()
  }, [isAuthenticated, token, userRole, navigate, logout])

  // 필드 변경 핸들러
  const handleFieldChange = useCallback((field: string, value: string | File) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // 에러 초기화
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: undefined
      }))
    }

    // 닉네임 변경 시 중복 체크 결과 초기화
    if (field === 'nickname') {
      setNicknameCheckResult(null)
    }
  }, [formErrors])

  // 닉네임 중복 체크 결과 업데이트
  const handleNicknameCheckResult = useCallback((result: {
    available: boolean
    message?: string
  } | null) => {
    setNicknameCheckResult(result)
  }, [])

  // 폼 제출 핸들러
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)

    try {
      // 닉네임 중복 체크 확인
      if (formData.nickname && nicknameCheckResult && !nicknameCheckResult.available) {
        setError('사용할 수 없는 닉네임입니다. 다른 닉네임을 선택해주세요.')
        setIsLoading(false)
        return
      }

      // API 연동 시 실제 API 호출로 변경
      // const updatedData = await updateMyPageData(formData)
      console.log('마이페이지 업데이트:', formData)
      
      // 임시 성공 처리
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setSuccessMessage('정보가 성공적으로 업데이트되었습니다.')
      
      // 업데이트된 데이터로 상태 갱신
      if (myPageData) {
        setMyPageData(prev => prev ? {
          ...prev,
          nickname: formData.nickname || prev.nickname,
          email: formData.email || prev.email,
          language: formData.language || prev.language,
          groupName: formData.groupName || prev.groupName
        } : null)
      }

      // 중복 체크 결과 초기화
      setNicknameCheckResult(null)
    } catch (err) {
      setError('정보 업데이트에 실패했습니다. 다시 시도해주세요.')
    } finally {
      setIsLoading(false)
    }
  }, [formData, myPageData, nicknameCheckResult])

  // 비밀번호 변경 핸들러
  const handlePasswordChange = useCallback(async (passwordData: PasswordChangeRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      // API 연동 시 실제 API 호출로 변경
      // await changePassword(passwordData)
      console.log('비밀번호 변경:', passwordData)
      
      // 임시 성공 처리
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setSuccessMessage('비밀번호가 성공적으로 변경되었습니다.')
      setIsPasswordModalOpen(false)
    } catch (err) {
      setError('비밀번호 변경에 실패했습니다. 다시 시도해주세요.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // 로딩 중이거나 데이터가 없으면 로딩 표시
  if (isLoading && !myPageData) {
    return (
      <MyPageLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">로딩 중...</div>
        </div>
      </MyPageLayout>
    )
  }

  if (!myPageData) {
    return (
      <MyPageLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">데이터를 불러올 수 없습니다.</div>
        </div>
      </MyPageLayout>
    )
  }

  return (
    <MyPageLayout>
      <form onSubmit={handleSubmit}>
        {/* 공통 필드 */}
        <CommonFields
          name={myPageData.name}
          nickname={formData.nickname || myPageData.nickname}
          email={formData.email || myPageData.email}
          onFieldChange={handleFieldChange}
          errors={formErrors}
          onNicknameCheckResult={handleNicknameCheckResult}
        />

        {/* 역할별 전용 필드 */}
        {userRole === 'FAN' && (
          <FanFields
            language={formData.language || myPageData.language || 'ko'}
            birthDate={myPageData.birthDate || ''}
            phone={myPageData.phone || ''}
            onFieldChange={handleFieldChange}
          />
        )}

        {userRole === 'MANAGER' && (
          <ManagerFields
            groupName={formData.groupName || myPageData.groupName || ''}
            groupImage={myPageData.groupImage}
            onFieldChange={handleFieldChange}
          />
        )}

        {userRole === 'ARTIST' && (
          <ArtistFields
            groupName={myPageData.artistGroupName || ''}
            artistImage={myPageData.artistImage}
            onFieldChange={handleFieldChange}
          />
        )}

        {/* 비밀번호 변경 버튼 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">보안</h2>
          <button
            type="button"
            onClick={() => setIsPasswordModalOpen(true)}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            비밀번호 변경
          </button>
        </div>

        {/* 에러 메시지 */}
        {error && <ErrorMessage message={error} />}

        {/* 성공 메시지 */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
            <p className="text-green-800">{successMessage}</p>
          </div>
        )}

        {/* 제출 버튼 */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            취소
          </button>
          <SubmitButton
            isLoading={isLoading}
            loadingText="저장 중..."
            className="px-6 py-2"
            disabled={!!(nicknameCheckResult && !nicknameCheckResult.available)}
          >
            저장하기
          </SubmitButton>
        </div>
      </form>

      {/* 비밀번호 변경 모달 */}
      <PasswordChangeModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSubmit={handlePasswordChange}
        isLoading={isLoading}
        error={error}
      />
    </MyPageLayout>
  )
}

export default MyPage 