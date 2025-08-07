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
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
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

        {myPageData.type === 'ARTIST' && myPageData.manager && (
          <ArtistFields
            groupName={myPageData.manager.groupName}
            artistImage={myPageData.manager.profileImg}
          />
        )}

        {/* 보안 섹션 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">보안</h2>
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              비밀번호 변경
            </button>
            
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50 transition-colors ml-4"
            >
              회원 탈퇴
            </button>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && <ErrorMessage message={error} />}

        {/* 성공 메시지 */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
            <p className="text-green-800">{successMessage}</p>
          </div>
        )}

        {/* 제출 버튼 - 아티스트는 수정 불가이므로 버튼 숨김 */}
        {myPageData.type !== 'ARTIST' && (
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