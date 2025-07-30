import React, { useState, useCallback } from 'react'

interface Photo {
  id: string
  url: string
  memberId: string
  timestamp: string
}

interface Member {
  id: string
  name: string
  photos: Photo[]
}

interface SmileDetectionModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete: (selectedPhotos: { [memberId: string]: Photo[] }) => void
  members: Member[]
  eventTitle: string
}

const SmileDetectionModal: React.FC<SmileDetectionModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  members,
  eventTitle
}) => {
  const [currentMemberIndex, setCurrentMemberIndex] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const [selectedPhotos, setSelectedPhotos] = useState<{ [memberId: string]: Photo[] }>({})
  const [expandedPhoto, setExpandedPhoto] = useState<Photo | null>(null)

  const currentMember = members[currentMemberIndex] || null
  const photosPerPage = 4
  const totalPages = Math.ceil((currentMember?.photos?.length || 0) / photosPerPage)
  const currentPhotos = (currentMember?.photos || []).slice(
    currentPage * photosPerPage,
    (currentPage + 1) * photosPerPage
  )

  const handlePhotoSelect = useCallback((photo: Photo) => {
    const memberSelectedPhotos = selectedPhotos[currentMember?.id] || []
    const isSelected = memberSelectedPhotos.some(p => p.id === photo.id)

    if (isSelected) {
      // 선택 취소
      const updatedPhotos = memberSelectedPhotos.filter(p => p.id !== photo.id)
      setSelectedPhotos(prev => ({
        ...prev,
        [currentMember?.id]: updatedPhotos
      }))
    } else {
      // 선택 (최대 4장)
      if (memberSelectedPhotos.length < 4) {
        const updatedPhotos = [...memberSelectedPhotos, photo]
        setSelectedPhotos(prev => ({
          ...prev,
          [currentMember?.id]: updatedPhotos
        }))
      }
    }
  }, [currentMember?.id, selectedPhotos])

  const handleNextMember = () => {
    if (currentMemberIndex < members.length - 1) {
      setCurrentMemberIndex(prev => prev + 1)
      setCurrentPage(0)
    }
  }

  const handleComplete = () => {
    onComplete(selectedPhotos)
  }

  const isLastMember = currentMemberIndex === members.length - 1
  const currentMemberSelectedPhotos = selectedPhotos[currentMember?.id] || []

  if (!isOpen || !members || members.length === 0 || !currentMember) return null

  return (
    <>
      {/* 확대된 사진 모달 */}
      {expandedPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-60">
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            <button
              onClick={() => setExpandedPhoto(null)}
              className="absolute top-4 right-4 text-white text-2xl hover:text-gray-300 transition-colors z-10"
            >
              ×
            </button>
            <img
              src={expandedPhoto.url}
              alt="확대된 사진"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl w-11/12 h-5/6 max-w-7xl flex flex-col">
        {/* 헤더 */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {eventTitle} - 웃음탐지 네컷사진 선택
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="mt-2">
            <span className="text-sm text-gray-600">
              {currentMember?.name} ({currentMemberIndex + 1}/{members.length})
            </span>
          </div>
        </div>

        {/* 메인 컨텐츠 */}
        <div className="flex-1 flex p-6 gap-6">
          {/* 왼쪽: 사진 선택 영역 */}
          <div className="flex-1 bg-gray-50 rounded-lg p-4 flex flex-col">
            <h3 className="text-lg font-semibold mb-4">사진 선택</h3>
            
            {/* 사진 그리드 */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              {currentPhotos.map((photo) => {
                const isSelected = currentMemberSelectedPhotos.some(p => p.id === photo.id)
                return (
                  <div
                    key={photo.id}
                    className={`relative aspect-[2/1] rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ${
                      isSelected ? 'ring-4 ring-purple-500' : 'hover:scale-105'
                    }`}
                                         onClick={() => handlePhotoSelect(photo)}
                   >
                     <img
                       src={photo.url}
                       alt="웃음탐지 사진"
                       className="w-full h-full object-cover"
                     />
                     {isSelected && (
                       <div className="absolute top-2 right-2 bg-purple-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                         <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                           <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                         </svg>
                       </div>
                     )}
                     {/* 확대 버튼 */}
                     <button
                       className="absolute top-2 left-2 bg-black bg-opacity-50 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-opacity-70 transition-all"
                       onClick={(e) => {
                         e.stopPropagation()
                         setExpandedPhoto(photo)
                       }}
                     >
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                       </svg>
                     </button>
                   </div>
                )
              })}
            </div>

            {/* 페이지네이션 */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-4">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                  disabled={currentPage === 0}
                  className="px-3 py-1 rounded bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  이전
                </button>
                <span className="text-sm text-gray-600">
                  {currentPage + 1} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                  disabled={currentPage === totalPages - 1}
                  className="px-3 py-1 rounded bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  다음
                </button>
              </div>
            )}
          </div>

                     {/* 오른쪽: 미리보기 영역 */}
           <div className="w-80 bg-gray-50 rounded-lg p-4 flex flex-col">
             <h3 className="text-lg font-semibold mb-4">미리보기</h3>
             
             {/* 네컷사진 프레임 (폴라로이드 스타일) */}
             <div className="bg-white rounded-lg p-6 shadow-lg mb-4">
               <div className="bg-white p-4 shadow-inner rounded-lg">
                 <div className="aspect-[1/1.5] bg-gray-100 rounded-lg overflow-hidden">
                   {currentMemberSelectedPhotos.length > 0 ? (
                     <div className="grid grid-cols-1 gap-1 h-full">
                       {currentMemberSelectedPhotos.map((photo, index) => (
                         <div
                           key={photo.id}
                           className="relative flex-1 cursor-pointer"
                           onClick={() => handlePhotoSelect(photo)}
                         >
                           <img
                             src={photo.url}
                             alt={`선택된 사진 ${index + 1}`}
                             className="w-full h-full object-cover"
                           />
                           <div className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition-colors">
                             ×
                           </div>
                         </div>
                       ))}
                       {/* 빈 공간 채우기 */}
                       {Array.from({ length: 4 - currentMemberSelectedPhotos.length }).map((_, index) => (
                         <div key={`empty-${index}`} className="flex-1 bg-gray-200" />
                       ))}
                     </div>
                   ) : (
                     <div className="h-full flex items-center justify-center text-gray-400">
                       사진을 선택해주세요
                     </div>
                   )}
                 </div>
               </div>
             </div>

                         {/* 선택된 사진 개수 */}
             <div className="text-center mb-4 mt-auto">
               <span className="text-sm text-gray-600">
                 {currentMemberSelectedPhotos.length}/4 선택됨
               </span>
             </div>

             {/* 다음 버튼 또는 완료 버튼 */}
             {!isLastMember ? (
               <button
                 onClick={handleNextMember}
                 disabled={currentMemberSelectedPhotos.length !== 4}
                 className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
               >
                 다음 멤버
               </button>
             ) : (
               <button
                 onClick={handleComplete}
                 disabled={currentMemberSelectedPhotos.length !== 4}
                 className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
               >
                 선택 완료
               </button>
             )}
           </div>
        </div>
        </div>
      </div>
    </>
  )
}

export default SmileDetectionModal 