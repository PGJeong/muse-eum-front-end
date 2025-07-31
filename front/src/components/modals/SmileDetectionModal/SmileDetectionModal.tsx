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
  const [selectedPhotos, setSelectedPhotos] = useState<{ [memberId: string]: Photo[] }>({})
  const [expandedPhoto, setExpandedPhoto] = useState<Photo | null>(null)

  const currentMember = members[currentMemberIndex] || null
  const currentPhotos = currentMember?.photos || []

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
    // 사진을 선택하지 않은 다음 멤버 찾기
    const nextIncompleteMemberIndex = members.findIndex((member, index) => 
      index > currentMemberIndex && (selectedPhotos[member.id]?.length || 0) !== 4
    )
    
    if (nextIncompleteMemberIndex !== -1) {
      setCurrentMemberIndex(nextIncompleteMemberIndex)
    } else {
      // 모든 다음 멤버가 완료되었으면 마지막 멤버로 이동
      setCurrentMemberIndex(members.length - 1)
    }
  }

  const handleComplete = () => {
    // 모든 멤버가 4장씩 선택했는지 확인
    const allMembersCompleted = members.every(member => 
      (selectedPhotos[member.id]?.length || 0) === 4
    )
    
    if (!allMembersCompleted) {
      // 선택되지 않은 멤버 찾기
      const incompleteMemberIndex = members.findIndex(member => 
        (selectedPhotos[member.id]?.length || 0) !== 4
      )
      
      if (incompleteMemberIndex !== -1) {
        setCurrentMemberIndex(incompleteMemberIndex)
        alert('모든 아티스트의 네컷사진을 선택해주세요.')
        return
      }
    }
    
    onComplete(selectedPhotos)
  }

  const currentMemberSelectedPhotos = selectedPhotos[currentMember?.id] || []
  
  // 모든 멤버가 4장씩 선택했는지 확인
  const allMembersCompleted = members.every(member => 
    (selectedPhotos[member.id]?.length || 0) === 4
  )
  
  // 현재 멤버가 마지막 멤버인지 확인
  const isLastMember = currentMemberIndex === members.length - 1

  if (!isOpen || !members || members.length === 0 || !currentMember) return null

  return (
    <>
                    {/* 확대된 사진 모달 */}
       {expandedPhoto && (
         <div 
           className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[70]"
           onClick={() => setExpandedPhoto(null)}
         >
           <div className="relative max-w-4xl max-h-[90vh] p-4" onClick={(e) => e.stopPropagation()}>
             <img
               src={expandedPhoto.url}
               alt="확대된 사진"
               className="max-w-full max-h-full object-contain"
             />
           </div>
         </div>
       )}

             <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
         <div className="bg-white rounded-lg shadow-xl w-11/12 max-h-[90vh] max-w-7xl flex flex-col overflow-hidden">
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
          
        </div>

                                   {/* 메인 컨텐츠 */}
          <div className="flex-1 flex p-6 gap-6 min-h-0">
            {/* 왼쪽: 아티스트 인덱스 */}
            <div className="w-48 bg-gray-100 rounded-lg p-4 flex flex-col">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">아티스트</h3>
              <div className="flex flex-col gap-2">
                {members.map((member, index) => (
                  <button
                    key={member.id}
                    onClick={() => setCurrentMemberIndex(index)}
                    className={`text-left p-3 rounded-lg transition-all duration-200 ${
                      index === currentMemberIndex
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium">{member.name}</div>
                    <div className="text-xs opacity-75">
                      {selectedPhotos[member.id]?.length || 0}/4 선택됨
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            {/* 중앙: 사진 선택 영역 */}
            <div className="flex-1 bg-gray-50 rounded-lg p-4 flex flex-col min-h-0">
             <h3 className="text-lg font-semibold mb-4 flex-shrink-0">사진 선택</h3>
            
                                                    {/* 사진 그리드 */}
              <div className="grid grid-cols-2 gap-4 overflow-y-auto flex-1" style={{ maxHeight: '600px', minHeight: '400px', gridAutoRows: '150px', paddingBottom: '20px' }}>
               {currentPhotos.map((photo) => {
                 const isSelected = currentMemberSelectedPhotos.some(p => p.id === photo.id)
                 return (
                                                           <div
                      key={photo.id}
                      className={`relative overflow-visible cursor-pointer transition-all duration-200 ${
                        isSelected ? 'ring-4 ring-purple-500' : 'hover:scale-105'
                      } ${currentMemberSelectedPhotos.length === 4 && !isSelected ? 'opacity-50 grayscale' : ''}`}
                      onClick={() => handlePhotoSelect(photo)}
                     >
                      <img
                        src={photo.url}
                        alt="웃음탐지 사진"
                        className={`w-full h-full object-cover ${currentMemberSelectedPhotos.length === 4 && !isSelected ? 'filter grayscale' : ''}`}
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
          </div>

                                           {/* 오른쪽: 미리보기 영역 */}
            <div className="w-72 bg-gray-50 rounded-lg p-4 flex flex-col min-h-0">
             
                           {/* 네컷사진 프레임 (폴라로이드 스타일) */}
              <div className="bg-white p-6 shadow-lg mb-4" style={{ height: '500px' }}>
                <div className="bg-white p-4 shadow-inner h-full">
                  <div className="bg-gray-100 overflow-hidden h-full">
                                         <div className="grid grid-cols-1 gap-1 h-full" style={{ gridTemplateRows: 'repeat(4, 1fr)' }}>
                       {Array.from({ length: 4 }).map((_, index) => {
                         const photo = currentMemberSelectedPhotos[index]
                         return (
                           <div
                             key={photo ? photo.id : `empty-${index}`}
                             className={`relative ${photo ? 'cursor-pointer' : ''}`}
                             onClick={() => photo && handlePhotoSelect(photo)}
                           >
                             {photo ? (
                               <>
                                 <img
                                   src={photo.url}
                                   alt={`선택된 사진 ${index + 1}`}
                                   className="w-full h-full object-cover"
                                 />
                                 <div className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition-colors">
                                   ×
                                 </div>
                               </>
                             ) : (
                               <div className="w-full h-full bg-gray-200" />
                             )}
                           </div>
                         )
                       })}
                     </div>
                  </div>
                </div>
              </div>

                         

                           {/* 다음 버튼 또는 완료 버튼 */}
              <div className="mt-auto">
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
      </div>
    </>
  )
}

export default SmileDetectionModal 