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
import { getMyPageData, updateMyPageData, changePassword, deleteUser } from '@/api/auth'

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
  
  // 사용자 역할 추출 및 토큰 유효성 검사 - 한 번만 실행
  const getUserRole = useCallback(() => {
    if (!token) {
      return null
    }

    // 토큰 유효성 검사
    if (!isTokenValid(token)) {
      return null
    }

    const role = extractRoleFromToken(token)
    return role
  }, [token])

  const userRole = getUserRole()
  
  // 마이페이지 데이터 상태
  const [myPageData, setMyPageData] = useState<MyPageData | null>(null)
  const [formData, setFormData] = useState<MyPageUpdateRequest>({})
  const [formErrors, setFormErrors] = useState<Record<string, string | undefined>>({})

  // 초기 데이터 로드
  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate('/login')
      return
    }

    if (!userRole) {
      logout()
      navigate('/')
      return
    }

    const loadMyPageData = async () => {
      try {
        setIsLoading(true)
        setError(null)
        
        const data = await getMyPageData()
        setMyPageData(data)
        
        // 폼 데이터 초기화
        const initialFormData: MyPageUpdateRequest = {}
        
        if (data.type === 'FAN' && data.fan) {
          initialFormData.nickname = data.fan.nickname
          initialFormData.language = data.fan.language
        } else if (data.type === 'MANAGER' && data.manager) {
          initialFormData.agencyName = data.manager.agencyName
          initialFormData.groupName = data.manager.groupName
        }
        
        setFormData(initialFormData)
      } catch (err) {
        console.error('마이페이지 데이터 로드 에러:', err)
        setError(err instanceof Error ? err.message : '마이페이지 정보를 불러오는데 실패했습니다.')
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
      // 아티스트는 수정 불가
      if (myPageData?.type === 'ARTIST') {
        setError('아티스트 계정은 마이페이지에서 정보 수정이 불가능합니다.')
        setIsLoading(false)
        return
      }

      // 닉네임 중복 체크 확인 (FAN인 경우)
      if (myPageData?.type === 'FAN' && formData.nickname && nicknameCheckResult && !nicknameCheckResult.available) {
        setError('사용할 수 없는 닉네임입니다. 다른 닉네임을 선택해주세요.')
        setIsLoading(false)
        return
      }

      // API 호출
      await updateMyPageData(formData, myPageData!.type as 'FAN' | 'MANAGER')
      
      setSuccessMessage('정보가 성공적으로 업데이트되었습니다.')
      
      // 업데이트된 데이터로 상태 갱신을 위해 마이페이지 데이터 다시 로드
      try {
        const updatedData = await getMyPageData()
        setMyPageData(updatedData)
        
        // 폼 데이터도 업데이트된 데이터로 초기화
        const newFormData: MyPageUpdateRequest = {}
        
        if (updatedData.type === 'FAN' && updatedData.fan) {
          newFormData.nickname = updatedData.fan.nickname
          newFormData.language = updatedData.fan.language
        } else if (updatedData.type === 'MANAGER' && updatedData.manager) {
          newFormData.agencyName = updatedData.manager.agencyName
          newFormData.groupName = updatedData.manager.groupName
        }
        
        setFormData(newFormData)
      } catch (reloadError) {
        console.error('업데이트 후 데이터 다시 로드 에러:', reloadError)
        // 데이터 다시 로드에 실패해도 업데이트는 성공했으므로 에러를 표시하지 않음
      }

      // 중복 체크 결과 초기화
      setNicknameCheckResult(null)
    } catch (err) {
      console.error('마이페이지 업데이트 에러:', err)
      setError(err instanceof Error ? err.message : '정보 업데이트에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }, [formData, myPageData, nicknameCheckResult])

  // 비밀번호 변경 핸들러
  const handlePasswordChange = useCallback(async (passwordData: PasswordChangeRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      await changePassword(passwordData)
      
      setSuccessMessage('비밀번호가 성공적으로 변경되었습니다.')
      setIsPasswordModalOpen(false)
    } catch (err) {
      console.error('비밀번호 변경 에러:', err)
      setError(err instanceof Error ? err.message : '비밀번호 변경에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // 회원 탈퇴 핸들러
  const handleDeleteAccount = useCallback(async () => {
    if (!window.confirm('정말로 회원 탈퇴를 하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      await deleteUser()
      
      setSuccessMessage('회원 탈퇴가 완료되었습니다.')
      logout()
      navigate('/')
    } catch (err) {
      console.error('회원 탈퇴 에러:', err)
      setError(err instanceof Error ? err.message : '회원 탈퇴에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }, [logout, navigate])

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
          nickname={myPageData.type === 'FAN' ? (formData.nickname !== undefined ? formData.nickname : myPageData.fan?.nickname) : undefined}
          email={myPageData.email}
          userType={myPageData.type}
          onFieldChange={handleFieldChange}
          errors={formErrors}
          onNicknameCheckResult={handleNicknameCheckResult}
        />

        {/* 역할별 전용 필드 */}
        {myPageData.type === 'FAN' && myPageData.fan && (
          <FanFields
            language={formData.language !== undefined ? formData.language : myPageData.fan.language}
            birthDate={myPageData.fan.birthDate}
            phone={myPageData.fan.phone}
            onFieldChange={handleFieldChange}
          />
        )}

        {myPageData.type === 'MANAGER' && myPageData.manager && (
          <ManagerFields
            agencyName={formData.agencyName !== undefined ? formData.agencyName : myPageData.manager.agencyName}
            groupName={formData.groupName !== undefined ? formData.groupName : myPageData.manager.groupName}
            profileImg={myPageData.manager.profileImg}
            onFieldChange={handleFieldChange}
          />
        )}

        {myPageData.type === 'ARTIST' && myPageData.artist && (
          <ArtistFields
            groupName={myPageData.manager?.groupName || ''}
            artistImage={myPageData.artist?.profileImg || ''}
          />
        )}

        {/* 보안 섹션 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 mb-8 hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              보안 설정
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center group"
            >
              <div className="flex items-center">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-white/30 transition-colors">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <div className="text-left">
                  <div className="font-semibold">비밀번호 변경</div>
                  <div className="text-xs text-blue-100">계정 보안 강화</div>
                </div>
              </div>
            </button>
            
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="px-6 py-4 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl text-sm font-semibold hover:from-red-600 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center group"
            >
              <div className="flex items-center">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-white/30 transition-colors">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <div className="text-left">
                  <div className="font-semibold">회원 탈퇴</div>
                  <div className="text-xs text-red-100">계정 삭제</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-800 font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* 성공 메시지 */}
        {successMessage && (
          <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-green-800 font-medium">{successMessage}</p>
            </div>
          </div>
        )}

        {/* 제출 버튼 - 아티스트는 수정 불가이므로 버튼 숨김 */}
        {myPageData.type !== 'ARTIST' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 mt-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0 lg:space-x-6">
              <div className="flex items-center text-gray-600">
                <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">변경사항을 저장하려면 아래 버튼을 클릭하세요</span>
              </div>
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full lg:w-auto">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-8 py-3 border-2 border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  취소
                </button>
                <SubmitButton
                  isLoading={isLoading}
                  loadingText="저장 중..."
                  className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl text-sm font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 whitespace-nowrap"
                  disabled={!!(nicknameCheckResult && !nicknameCheckResult.available)}
                >
                  저장하기
                </SubmitButton>
              </div>
            </div>
          </div>
        )}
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