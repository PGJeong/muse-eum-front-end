import React, { useState, useEffect } from 'react'
import { archiveAPI } from '../../../api/archive'
import { getMockSmileCandidates } from '../../../mocks/photobookMockData'
import type { SmileCandidatesResponse } from '../../../types/photobook'

interface PhotoSelectionStepProps {
  currentMember: any
  currentMemberIndex: number
  photobookId: string
  selectedPhotos: string[]
  onPhotoSelectionChange: (photos: string[]) => void
  onNext: () => void
  onClose: () => void
}

const PhotoSelectionStep: React.FC<PhotoSelectionStepProps> = ({
  currentMember,
  currentMemberIndex,
  photobookId,
  selectedPhotos,
  onPhotoSelectionChange,
  onNext,
  onClose
}) => {
  const [candidates, setCandidates] = useState<SmileCandidatesResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)
  const [expandedImage, setExpandedImage] = useState<string | null>(null)

  const totalPages = 2 // 8장을 4장씩 나누면 2페이지
  const photosPerPage = 4

  // 웃음탐지 후보 이미지 로드
  useEffect(() => {
    loadCandidates()
  }, [currentMemberIndex])

  const loadCandidates = async () => {
    try {
      setLoading(true)
      let response: SmileCandidatesResponse

      // 실제 API 우선 시도
      try {
        const currentMemberId = currentMember?.id
        if (!currentMemberId) {
          console.error('현재 멤버 ID가 없습니다.')
          return
        }
        
        console.log('웃음탐지 후보 API 호출:', { photobookId, artistUuid: currentMemberId })
        response = await archiveAPI.getSmileCandidates(photobookId, currentMemberId)
        console.log('웃음탐지 후보 (실제 API):', response)
      } catch (err) {
        console.log('백엔드 연결 실패, 목업 데이터 사용:', err)
        console.log('에러 상세:', (err as any)?.response?.data || (err as any)?.message)
        response = getMockSmileCandidates(photobookId)
      }

      if (response.isSuccess) {
        setCandidates(response)
        // 현재 멤버가 바뀌면 이전 선택을 초기화
        onPhotoSelectionChange([])
      }
    } catch (err) {
      console.error('웃음탐지 후보 로드 실패:', err)
    } finally {
      setLoading(false)
    }
  }

  // 사진 선택/해제
  const togglePhotoSelection = (imageUrl: string) => {
    if (selectedPhotos.includes(imageUrl)) {
      // 선택 해제
      const newSelected = selectedPhotos.filter(url => url !== imageUrl)
      onPhotoSelectionChange(newSelected)
    } else {
      // 선택 (최대 4장)
      if (selectedPhotos.length < 4) {
        const newSelected = [...selectedPhotos, imageUrl]
        onPhotoSelectionChange(newSelected)
      }
    }
  }

  // 현재 페이지의 사진들
  const getCurrentPagePhotos = () => {
    if (!candidates?.result.imageUrl) return []
    const startIndex = currentPage * photosPerPage
    return candidates.result.imageUrl.slice(startIndex, startIndex + photosPerPage)
  }

  return (
    <div className="flex gap-6 h-full">
      {/* 왼쪽: 사진 선택 영역 */}
      <div className="flex-1 flex flex-col">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          사진 선택 ({selectedPhotos.length}/4)
        </h3>
        
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
                              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F56386] mx-auto mb-4"></div>
              <p className="text-gray-600">사진을 불러오는 중...</p>
            </div>
          </div>
        ) : (
          <>
            {/* 사진 그리드 */}
            <div className="flex-1 bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4 h-full">
                {getCurrentPagePhotos().map((imageUrl, index) => (
                  <div
                    key={index}
                    className="relative aspect-[8/3] bg-white overflow-hidden cursor-pointer group"
                    onClick={() => togglePhotoSelection(imageUrl)}
                  >
                    <img
                      src={imageUrl}
                      alt={`후보 사진 ${currentPage * photosPerPage + index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* 선택 표시 */}
                    {selectedPhotos.includes(imageUrl) && (
                                              <div className="absolute inset-0 bg-[#F56386] bg-opacity-30 flex items-center justify-center">
                          <div className="bg-[#F56386] text-white rounded-full p-2">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    )}
                    
                    {/* 확대 버튼 */}
                    <button
                      className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation()
                        setExpandedImage(imageUrl)
                      }}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 페이지네이션 */}
            <div className="flex justify-center items-center mt-4 space-x-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
                className="p-2 bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <span className="text-sm text-gray-600">
                {currentPage + 1} / {totalPages}
              </span>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                disabled={currentPage === totalPages - 1}
                className="p-2 bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>

      {/* 오른쪽: 미리보기 영역 */}
      <div className="w-80 flex-shrink-0">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">선택된 사진</h3>
        
        <div className="bg-white p-4 shadow-lg" style={{ paddingBottom: 'calc(100% * 0.250)' }}>
          <div className="overflow-hidden">
            <div className="grid grid-cols-1 gap-0" style={{ gridTemplateRows: 'repeat(4, 1fr)' }}>
              {Array.from({ length: 4 }).map((_, index) => {
                const photo = selectedPhotos[index]
                return (
                  <div
                    key={photo ? `preview-${index}` : `empty-${index}`}
                    className="relative aspect-[8/3] cursor-pointer"
                    onClick={() => photo && togglePhotoSelection(photo)}
                  >
                    {photo ? (
                      <>
                        <img
                          src={photo}
                          alt={`선택된 사진 ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {/* 선택 취소 표시 */}
                        <div className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 hover:opacity-100 transition-opacity">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400 text-sm">선택된 사진 없음</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="absolute bottom-6 left-6 right-6">
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {selectedPhotos.length === 4 ? (
              <span className="text-green-600">✓ 4장 모두 선택되었습니다</span>
            ) : (
              <span>4장을 선택해주세요 ({selectedPhotos.length}/4)</span>
            )}
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              onClick={onNext}
              disabled={selectedPhotos.length !== 4}
              className="px-6 py-2 bg-[#F56386] text-white rounded-lg font-medium hover:bg-[#e55a7a] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              다음
            </button>
          </div>
        </div>
      </div>

      {/* 확대된 이미지 모달 */}
      {expandedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <img
              src={expandedImage}
              alt="확대된 이미지"
              className="max-w-full max-h-full object-contain"
            />
            <button
              onClick={() => setExpandedImage(null)}
              className="absolute top-4 right-4 bg-black bg-opacity-50 text-white rounded-full p-2 hover:bg-opacity-70 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PhotoSelectionStep
