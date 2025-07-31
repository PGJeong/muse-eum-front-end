import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import SmileDetectionModal from '../components/modals/SmileDetectionModal'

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
  smileDetectionPhotos?: Photo[]
  realtimePhotos?: Photo[]
  videoUrl?: string
}

interface PhotobookData {
  id: string
  eventTitle: string
  members: Member[]
  smileDetectionCompleted: boolean
}

const PhotobookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [photobookData, setPhotobookData] = useState<PhotobookData | null>(null)
  const [showSmileDetectionModal, setShowSmileDetectionModal] = useState(false)
  const [showFinalResult, setShowFinalResult] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('smile-detection')
  const [loading, setLoading] = useState(true)

  // 임시 데이터 (실제로는 API에서 가져올 데이터)
  useEffect(() => {
    try {
      // 시뮬레이션을 위한 임시 데이터
      const mockData: PhotobookData = {
        id: id || '1',
        eventTitle: '2024 뮤즈엄 팬미팅',
        members: [
          {
            id: '1',
            name: '김지은',
            photos: Array.from({ length: 8 }, (_, i) => ({
              id: `photo-1-${i}`,
              url: `https://picsum.photos/400/200?random=${i}`,
              memberId: '1',
              timestamp: new Date().toISOString()
            })),
            smileDetectionPhotos: id === '1' ? undefined : Array.from({ length: 4 }, (_, i) => ({
              id: `smile-1-${i}`,
              url: `https://picsum.photos/400/200?random=${i + 10}`,
              memberId: '1',
              timestamp: new Date().toISOString()
            })),
            realtimePhotos: Array.from({ length: 6 }, (_, i) => ({
              id: `realtime-1-${i}`,
              url: `https://picsum.photos/400/300?random=${i + 20}`,
              memberId: '1',
              timestamp: new Date().toISOString()
            })),
            videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4'
          },
          {
            id: '2',
            name: '박민수',
            photos: Array.from({ length: 8 }, (_, i) => ({
              id: `photo-2-${i}`,
              url: `https://picsum.photos/400/200?random=${i + 30}`,
              memberId: '2',
              timestamp: new Date().toISOString()
            })),
            smileDetectionPhotos: id === '1' ? undefined : Array.from({ length: 4 }, (_, i) => ({
              id: `smile-2-${i}`,
              url: `https://picsum.photos/400/200?random=${i + 40}`,
              memberId: '2',
              timestamp: new Date().toISOString()
            })),
            realtimePhotos: Array.from({ length: 6 }, (_, i) => ({
              id: `realtime-2-${i}`,
              url: `https://picsum.photos/400/300?random=${i + 50}`,
              memberId: '2',
              timestamp: new Date().toISOString()
            })),
            videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4'
          }
        ],
        smileDetectionCompleted: id !== '1' // ID가 1이 아닌 경우 완료된 것으로 가정
      }

      setPhotobookData(mockData)
      setLoading(false)

      // 웃음탐지가 완료되지 않았으면 모달 표시
      if (!mockData.smileDetectionCompleted) {
        setShowSmileDetectionModal(true)
      } else {
        // 이미 완료된 경우 첫 번째 멤버 섹션으로 스크롤
        setActiveSection(`member-${mockData.members[0].id}`)
      }
    } catch (error) {
      console.error('데이터 로딩 중 에러 발생:', error)
      setLoading(false)
    }
  }, [id])

  const handleSmileDetectionComplete = (selectedPhotos: { [memberId: string]: Photo[] }) => {
    // 선택된 사진들을 저장하는 로직 (실제로는 API 호출)
    console.log('선택된 사진들:', selectedPhotos)
    
    // 포토북 데이터 업데이트
    if (photobookData) {
      const updatedMembers = photobookData.members.map(member => ({
        ...member,
        smileDetectionPhotos: selectedPhotos[member.id] || []
      }))
      
      setPhotobookData({
        ...photobookData,
        members: updatedMembers,
        smileDetectionCompleted: true
      })
    }
    
    setShowSmileDetectionModal(false)
    setShowFinalResult(true)
  }

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId)
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    )
  }

  if (!photobookData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">포토북을 찾을 수 없습니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* 웃음탐지 네컷사진 선택 모달 */}
      {photobookData && (
        <SmileDetectionModal
          isOpen={showSmileDetectionModal}
          onClose={() => setShowSmileDetectionModal(false)}
          onComplete={handleSmileDetectionComplete}
          members={photobookData.members}
          eventTitle={photobookData.eventTitle}
        />
      )}

      {/* 최종 결과 모달 */}
      {showFinalResult && photobookData && photobookData.members && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-11/12 h-5/6 max-w-6xl flex flex-col">
            {/* 헤더 */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">
                  {photobookData.eventTitle} - 최종 웃음탐지 네컷사진
                </h2>
                <button
                  onClick={() => setShowFinalResult(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* 멤버별 네컷사진 */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {photobookData.members?.map((member) => (
                  <div key={member.id} className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">{member.name}</h3>
                                         {member.smileDetectionPhotos && member.smileDetectionPhotos.length > 0 ? (
                       <div className="bg-white p-6 shadow-lg">
                         <div className="bg-white p-4 shadow-inner">
                           <div className="bg-gray-100 overflow-hidden">
                             <div className="grid grid-cols-1 gap-1 h-full" style={{ gridTemplateRows: 'repeat(4, 1fr)' }}>
                               {Array.from({ length: 4 }).map((_, index) => {
                                 const photo = member.smileDetectionPhotos?.[index]
                                 return (
                                   <div key={photo ? photo.id : `empty-${index}`} className="relative">
                                     {photo ? (
                                       <img
                                         src={photo.url}
                                         alt={`웃음탐지 사진 ${index + 1}`}
                                         className="w-full h-full object-cover"
                                       />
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
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        웃음탐지 네컷사진이 없습니다.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 하단 버튼 */}
            <div className="p-6 border-t border-gray-200">
              <div className="flex justify-center">
                <button
                  onClick={() => setShowFinalResult(false)}
                  className="px-8 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  포토북 보기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 브레드크럼 */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-600">
            <li>
              <Link to="/archive" className="hover:text-purple-600 transition-colors">
                아카이브
              </Link>
            </li>
            <li>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </li>
            <li className="text-gray-900 font-medium">{photobookData.eventTitle}</li>
          </ol>
        </nav>

        {/* 포토북 타이틀 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{photobookData.eventTitle}</h1>
          <p className="text-gray-600">특별한 순간들을 담은 포토북</p>
        </div>

        {/* 멤버 인덱스 */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">멤버별 콘텐츠</h2>
          <div className="flex flex-wrap gap-4">
            {photobookData.members?.map((member) => (
              <button
                key={member.id}
                onClick={() => scrollToSection(`member-${member.id}`)}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeSection === `member-${member.id}`
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-purple-50 border border-gray-200'
                }`}
              >
                {member.name}
              </button>
            ))}
          </div>
        </div>

        {/* 멤버별 콘텐츠 섹션 */}
        {photobookData.members?.map((member) => (
          <div key={member.id} id={`member-${member.id}`} className="mb-12">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">{member.name}</h3>
              
                             {/* 웃음탐지 네컷사진 */}
               <div className="mb-8">
                 <h4 className="text-xl font-semibold text-gray-800 mb-4">웃음탐지 네컷사진</h4>
                                   {member.smileDetectionPhotos && member.smileDetectionPhotos.length > 0 ? (
                    <div className="bg-white p-6 shadow-lg">
                      <div className="bg-white p-4 shadow-inner">
                        <div className="bg-gray-100 overflow-hidden">
                          <div className="grid grid-cols-1 gap-1 h-full" style={{ gridTemplateRows: 'repeat(4, 1fr)' }}>
                            {Array.from({ length: 4 }).map((_, index) => {
                              const photo = member.smileDetectionPhotos?.[index]
                              return (
                                <div key={photo ? photo.id : `empty-${index}`} className="relative">
                                  {photo ? (
                                    <img
                                      src={photo.url}
                                      alt={`웃음탐지 사진 ${index + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-gray-200" />
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 text-center">
                        <span className="text-sm text-gray-600 bg-purple-100 px-3 py-1 rounded-full">
                          웃음탐지로 선택된 4장의 사진
                        </span>
                      </div>
                    </div>
                 ) : (
                   <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                     <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                     </svg>
                     <p>웃음탐지 네컷사진이 선택되지 않았습니다.</p>
                   </div>
                 )}
               </div>

                             {/* 실시간 2분할 사진 */}
               <div className="mb-8">
                 <h4 className="text-xl font-semibold text-gray-800 mb-4">실시간 2분할 사진</h4>
                 {member.realtimePhotos && member.realtimePhotos.length > 0 ? (
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                     {member.realtimePhotos.map((photo) => (
                       <div key={photo.id} className="aspect-[2/1] rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                         <img
                           src={photo.url}
                           alt="실시간 사진"
                           className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                         />
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                     <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                     </svg>
                     <p>실시간 2분할 사진이 없습니다.</p>
                   </div>
                 )}
               </div>

               {/* 전체 통화 영상 */}
               <div>
                 <h4 className="text-xl font-semibold text-gray-800 mb-4">전체 통화 영상</h4>
                 {member.videoUrl ? (
                   <div className="aspect-video rounded-lg overflow-hidden shadow-md">
                     <video
                       src={member.videoUrl}
                       controls
                       className="w-full h-full object-cover"
                       poster="https://picsum.photos/800/450?random=video"
                     >
                       브라우저가 비디오를 지원하지 않습니다.
                     </video>
                   </div>
                 ) : (
                   <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                     <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                     </svg>
                     <p>영상이 없습니다.</p>
                   </div>
                 )}
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PhotobookDetailPage 