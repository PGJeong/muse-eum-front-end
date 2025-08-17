import React, { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { artistAPI } from '@/api/auth'
import type { ArtistInfo, ArtistSignupRequest, ArtistUpdateRequest } from '@/types/auth'

const ArtistManagementPage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore()
  const [artists, setArtists] = useState<ArtistInfo[]>([])
  const [groupInfo, setGroupInfo] = useState<{ agencyName: string | null; groupName: string }>({
    agencyName: null,
    groupName: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  
  // 아티스트 등록 폼 상태
  const [formData, setFormData] = useState<ArtistSignupRequest>({
    name: '',
    email: '',
    profileImg: undefined
  })
  
  // 수정 모드 상태
  const [editingArtist, setEditingArtist] = useState<ArtistInfo | null>(null)
  const [editFormData, setEditFormData] = useState<ArtistUpdateRequest>({
    artistUuid: '',
    name: '',
    profileImg: undefined
  })
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const editFileInputRef = useRef<HTMLInputElement>(null)

  // 권한 확인
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'MANAGER') {
      setError('매니저 권한이 필요합니다.')
      return
    }
    
    fetchArtists()
  }, [isAuthenticated, user])

  // 아티스트 목록 조회
  const fetchArtists = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await artistAPI.getArtistList()
      // 서버 응답 구조에 맞게 수정: response.result.content 사용
      setArtists(response.result.content || [])
      // 그룹 정보도 저장
      setGroupInfo({
        agencyName: response.result.agencyName,
        groupName: response.result.groupName
      })
    } catch (error) {
      setError(error instanceof Error ? error.message : '아티스트 목록 조회에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  // 파일 선택 핸들러
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
    const file = event.target.files?.[0]
    if (file) {
      if (isEdit) {
        setEditFormData(prev => ({ ...prev, profileImg: file }))
      } else {
        setFormData(prev => ({ ...prev, profileImg: file }))
      }
    }
  }

  // 이미지 미리보기 URL 생성 (메모리 누수 방지)
  const [imagePreviewUrls, setImagePreviewUrls] = useState<{ [key: string]: string }>({})

  const getImagePreview = (file: File | undefined, key: string): string => {
    if (!file) return ''
    
    // 이미 생성된 URL이 있으면 반환
    if (imagePreviewUrls[key]) {
      return imagePreviewUrls[key]
    }
    
    // 새로운 URL 생성
    const url = URL.createObjectURL(file)
    setImagePreviewUrls(prev => ({ ...prev, [key]: url }))
    return url
  }

  // 컴포넌트 언마운트 시 URL 정리
  useEffect(() => {
    return () => {
      Object.values(imagePreviewUrls).forEach(url => {
        URL.revokeObjectURL(url)
      })
    }
  }, [imagePreviewUrls])

  // 아티스트 등록
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)
    
    try {
      await artistAPI.signupArtist(formData)
      setSuccessMessage('아티스트가 성공적으로 등록되었습니다.')
      setFormData({ name: '', email: '', profileImg: undefined })
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      // 이미지 미리보기 URL 정리
      if (imagePreviewUrls['new']) {
        URL.revokeObjectURL(imagePreviewUrls['new'])
        setImagePreviewUrls(prev => {
          const newUrls = { ...prev }
          delete newUrls['new']
          return newUrls
        })
      }
      fetchArtists() // 목록 새로고침
    } catch (error) {
      setError(error instanceof Error ? error.message : '아티스트 등록에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  // 수정 모드 시작
  const handleEdit = (artist: ArtistInfo) => {
    setEditingArtist(artist)
    setEditFormData({
      artistUuid: artist.uuid,
      name: artist.name,
      profileImg: undefined
    })
  }

  // 수정 취소
  const handleCancelEdit = () => {
    setEditingArtist(null)
    setEditFormData({ artistUuid: '', name: '', profileImg: undefined })
    if (editFileInputRef.current) {
      editFileInputRef.current.value = ''
    }
    // 수정용 이미지 미리보기 URL 정리
    if (imagePreviewUrls['edit']) {
      URL.revokeObjectURL(imagePreviewUrls['edit'])
      setImagePreviewUrls(prev => {
        const newUrls = { ...prev }
        delete newUrls['edit']
        return newUrls
      })
    }
  }

  // 아티스트 수정
  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!editingArtist) return
    
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)
    
    try {
      await artistAPI.updateArtist(editFormData)
      setSuccessMessage('아티스트 정보가 성공적으로 수정되었습니다.')
      setEditingArtist(null)
      setEditFormData({ artistUuid: '', name: '', profileImg: undefined })
      if (editFileInputRef.current) {
        editFileInputRef.current.value = ''
      }
      // 수정용 이미지 미리보기 URL 정리
      if (imagePreviewUrls['edit']) {
        URL.revokeObjectURL(imagePreviewUrls['edit'])
        setImagePreviewUrls(prev => {
          const newUrls = { ...prev }
          delete newUrls['edit']
          return newUrls
        })
      }
      fetchArtists() // 목록 새로고침
    } catch (error) {
      setError(error instanceof Error ? error.message : '아티스트 수정에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  // 아티스트 삭제
  const handleDelete = async (uuid: string) => {
    if (!window.confirm('정말로 이 아티스트를 삭제하시겠습니까?')) {
      return
    }
    
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)
    
    try {
      await artistAPI.deleteArtist(uuid)
      setSuccessMessage('아티스트가 성공적으로 삭제되었습니다.')
      fetchArtists() // 목록 새로고침
    } catch (error) {
      setError(error instanceof Error ? error.message : '아티스트 삭제에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  // 권한이 없는 경우
  if (!isAuthenticated || user?.role !== 'MANAGER') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-nav flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">접근 권한 없음</h2>
          <p className="text-gray-600">매니저 권한이 필요합니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-nav pb-8">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* 현대적인 헤더 섹션 */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-purple-800 to-indigo-900 bg-clip-text text-transparent mb-4">
              아티스트 관리
            </h1>
            <p className="text-gray-600 text-lg">
              매니저가 관리하는 아티스트 계정을 관리할 수 있습니다
            </p>
          </div>

          {/* 에러/성공 메시지 */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">{successMessage}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-8">
            {/* 아티스트 등록 섹션 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">아티스트 등록</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-start space-x-8">
                  {/* 이미지 업로드 */}
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300 hover:border-purple-400 transition-colors">
                      {formData.profileImg ? (
                        <img
                          src={getImagePreview(formData.profileImg, 'new')}
                          alt="프로필 미리보기"
                          className="w-20 h-20 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs text-center">아티스트<br />이미지</span>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileSelect(e, false)}
                      className="mt-3 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 transition-colors"
                    />
                  </div>

                  {/* 입력 필드들 */}
                  <div className="flex-1 space-y-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                        이름
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                        placeholder="아티스트 이름을 입력하세요"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        이메일
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                        placeholder="이메일을 입력하세요"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isLoading ? '등록 중...' : '등록'}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* 아티스트 목록 섹션 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">아티스트 목록</h2>
              
              {/* 그룹 정보 표시 */}
              {groupInfo.groupName && (
                <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h3 className="text-sm font-medium text-purple-900">그룹 정보</h3>
                      <p className="text-sm text-purple-700">
                        그룹명: {groupInfo.groupName}
                        {groupInfo.agencyName && ` | 소속사: ${groupInfo.agencyName}`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {isLoading && artists.length === 0 ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                  <p className="text-gray-500 mt-4">아티스트 목록을 불러오는 중...</p>
                </div>
              ) : artists.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">등록된 아티스트가 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {artists.map((artist) => (
                    <div key={artist.uuid} className="border border-gray-200 rounded-lg p-6 bg-gray-50 hover:bg-gray-100 transition-colors">
                      {editingArtist?.uuid === artist.uuid ? (
                        // 수정 폼
                        <form onSubmit={handleUpdate} className="flex items-start space-x-8">
                          <div className="flex-shrink-0">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300 hover:border-purple-400 transition-colors">
                              {editFormData.profileImg ? (
                                <img
                                  src={getImagePreview(editFormData.profileImg, 'edit')}
                                  alt="프로필 미리보기"
                                  className="w-16 h-16 rounded-full object-cover"
                                />
                              ) : artist.profileImg ? (
                                <img
                                  src={artist.profileImg}
                                  alt={artist.name}
                                  className="w-16 h-16 rounded-full object-cover"
                                />
                              ) : (
                                <span className="text-gray-400 text-xs text-center">프로필<br />이미지</span>
                              )}
                            </div>
                            <input
                              ref={editFileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFileSelect(e, true)}
                              className="mt-2 text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 transition-colors"
                            />
                          </div>

                          <div className="flex-1 space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">아티스트 정보</label>
                              <div className="flex items-center space-x-4">
                                <div className="flex-1">
                                  <div className="text-xs text-gray-500 mb-1">이름 *</div>
                                  <input
                                    type="text"
                                    value={editFormData.name}
                                    onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                                    className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                                    required
                                  />
                                </div>
                                <div className="flex-1">
                                  <div className="text-xs text-gray-500 mb-1">이메일 (수정 불가)</div>
                                  <input
                                    type="email"
                                    value={editingArtist?.email || ''}
                                    disabled
                                    className="w-full p-3 text-sm border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex space-x-3">
                            <button
                              type="submit"
                              disabled={isLoading}
                              className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                            >
                              {isLoading ? '저장 중...' : '저장'}
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              className="px-4 py-2 bg-gray-500 text-white text-sm rounded-lg font-medium hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                            >
                              취소
                            </button>
                          </div>
                        </form>
                      ) : (
                        // 일반 표시
                        <div className="flex items-center space-x-8">
                          <div className="flex-shrink-0">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                              {artist.profileImg ? (
                                <img
                                  src={artist.profileImg}
                                  alt={artist.name}
                                  className="w-16 h-16 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                                  <span className="text-gray-400 text-xs">프로필</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex-1">
                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">아티스트 정보</label>
                                <div className="flex items-center space-x-4">
                                  <div className="flex-1">
                                    <div className="text-xs text-gray-500 mb-1">이름</div>
                                    <div className="p-3 text-sm bg-white border border-gray-200 rounded-lg">
                                      {artist.name}
                                    </div>
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-xs text-gray-500 mb-1">이메일</div>
                                    <div className="p-3 text-sm bg-gray-100 border border-gray-200 rounded-lg text-gray-500">
                                      {artist.email}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex space-x-3">
                            <button
                              onClick={() => handleEdit(artist)}
                              className="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg font-medium hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
                            >
                              수정
                            </button>
                            <button
                              onClick={() => handleDelete(artist.uuid)}
                              className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                            >
                              삭제
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ArtistManagementPage 