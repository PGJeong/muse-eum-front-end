import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { archiveAPI } from '../api/archive'
import { eventAPI } from '../api/event'
import type { Member } from '../types/photobook'

import SmileDetectionModal from '../components/modals/SmileDetectionModal'
import VideoEditModal from '../components/modals/VideoEditModal'
import ImageZoomModal from '../components/modals/ImageZoomModal'

interface PhotobookData {
  id: string
  eventTitle: string
  eventDate: string
  eventImageUrl?: string
  members: Member[]
  smileDetectionCompleted: boolean
}

const PhotobookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()

  const [photobookData, setPhotobookData] = useState<PhotobookData | null>(null)
  const [showSmileDetectionModal, setShowSmileDetectionModal] = useState(false)
  const [showFinalResult, setShowFinalResult] = useState(false)
  const [showVideoEditModal, setShowVideoEditModal] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('smile-detection')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTabs, setActiveTabs] = useState<{ [memberId: string]: string }>(
    {},
  )
  const [photoIndices, setPhotoIndices] = useState<{
    [memberId: string]: number
  }>({})
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string>('')
  const [showImageZoomModal, setShowImageZoomModal] = useState(false)
  const [zoomedImages, setZoomedImages] = useState<Array<{ url: string; alt: string }>>([])
  const [zoomedImageIndex, setZoomedImageIndex] = useState<number>(0)
  


  // 실제 API 호출로 아카이브 상세 정보 가져오기
  useEffect(() => {
    const fetchArchiveDetail = async () => {
      if (!id) return

      try {
        setLoading(true)
        setError(null)
        
        // 포토북 목록에서 해당 포토북의 eventId와 eventName 찾기
        let eventId: string | null = null
        let eventName: string | null = null
        try {
          console.log('포토북 목록에서 eventId와 eventName 찾기 시도')
          const photobooksResponse = await archiveAPI.getPaginatedPhotobooks()
          console.log('포토북 목록 (실제 API):', photobooksResponse)

          if (photobooksResponse.isSuccess) {
            const targetPhotobook = photobooksResponse.result.content.find(
              photobook => photobook.photobookId.toString() === id
            )
            
            if (targetPhotobook) {
              eventId = targetPhotobook.eventId.toString()
              eventName = targetPhotobook.eventName
              console.log('포토북에서 찾은 eventId:', eventId)
              console.log('포토북에서 찾은 eventName:', eventName)
            } else {
              console.log('해당 포토북을 목록에서 찾을 수 없음, 임시 eventId 사용')
              eventId = '49' // 임시 eventId
            }
          } else {
            console.log('포토북 목록 조회 실패, 임시 eventId 사용')
            eventId = '49' // 임시 eventId
          }
        } catch (err) {
          console.error('포토북 목록 조회 중 에러:', err)
          eventId = '49' // 임시 eventId
        }

        // 이벤트 상세 정보 가져오기
        let eventImageUrl: string | undefined;
        let eventStartDate: string = '2024-01-01 00:00'; // 기본값
        let eventTitle: string = eventName || `포토북 ${id}`; // 포토북 목록에서 가져온 eventName 우선 사용
        
        if (eventId) {
          try {
            console.log('이벤트 상세 정보 API 호출:', { eventId });
            const eventResponse = await eventAPI.getEvent(eventId);
            console.log('이벤트 상세 정보 (실제 API):', eventResponse);
            
            if (eventResponse.isSuccess) {
              eventImageUrl = eventResponse.result.imageUrl || undefined;
              // 이벤트 시작 날짜를 'yyyy-mm-dd hh:mm' 형식으로 변환
              const startAt = eventResponse.result.startAt || '2024-01-01';
              if (startAt) {
                const date = new Date(startAt);
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                const hours = String(date.getHours()).padStart(2, '0');
                const minutes = String(date.getMinutes()).padStart(2, '0');
                eventStartDate = `${year}-${month}-${day} ${hours}:${minutes}`;
              }
              // 포토북 목록에서 가져온 eventName이 없을 때만 이벤트 상세에서 가져온 이름 사용
              if (!eventName) {
                eventTitle = eventResponse.result.name || `포토북 ${id}`;
              }
              console.log('이벤트 이미지 URL:', eventImageUrl);
              console.log('이벤트 시작일:', eventStartDate);
              console.log('이벤트 제목:', eventTitle);
            }
          } catch (err) {
            console.warn('이벤트 상세 정보 로드 실패:', err);
          }
        }
        
        // 포토북 상세 정보 구성
        const archiveData = {
          id: id,
          title: eventTitle,
          releaseDate: eventStartDate,
          eventId: eventId,
          smileDetectionCompleted: false
        }
        console.log('포토북 상세 정보:', archiveData)
        
        // 행사 참여 아티스트 목록 조회
        try {
          console.log('행사 참여 아티스트 API 호출:', { eventId: archiveData.eventId })
          const artistsResponse = await eventAPI.getEventArtists(archiveData.eventId!)
          console.log('행사 참여 아티스트 (실제 API):', artistsResponse)

          if (artistsResponse.isSuccess) {
            // 아티스트 목록을 멤버 형태로 변환
            const members = artistsResponse.result.map(artist => ({
              id: artist.artistUuid,
              name: artist.artistName,
              photos: [],
              profileImageUrl: artist.profileImageUrl,
              order: artist.order
            }))

            // API 응답을 PhotobookData 형태로 변환
            const photobookData: PhotobookData = {
              id: archiveData.id,
              eventTitle: archiveData.title,
              eventDate: archiveData.releaseDate || '2024-01-01',
              eventImageUrl: eventImageUrl,
              members: members,
              smileDetectionCompleted: archiveData.smileDetectionCompleted || false
            }

            setPhotobookData(photobookData)

            // 초기 탭 상태 설정
            const initialTabs: { [memberId: string]: string } = {}
            photobookData.members.forEach(member => {
              initialTabs[member.id] = 'smile'
            })
            setActiveTabs(initialTabs)

            // 웃음탐지 상태 확인
            await checkSmileDetectionStatus(id)
          } else {
            console.error('아티스트 목록 조회 실패:', artistsResponse.message)
            setError('아티스트 정보를 불러오는데 실패했습니다.')
          }
        } catch (err) {
          console.error('아티스트 목록 조회 중 에러:', err)
          // 아티스트 API 실패 시 임시 멤버 데이터 사용
          const fallbackMembers = [
            { id: '4310a6e2-45f5-4d8a-9ac4-aab6783d7d35', name: '정유진', photos: [] },
            { id: 'f1255923-bfc2-4463-85d3-08190b15af10', name: '이태희', photos: [] }
          ]
          
          const photobookData: PhotobookData = {
            id: archiveData.id,
            eventTitle: archiveData.title,
            eventDate: archiveData.releaseDate || '2024-01-01',
            eventImageUrl: eventImageUrl,
            members: fallbackMembers,
            smileDetectionCompleted: archiveData.smileDetectionCompleted || false
          }

          setPhotobookData(photobookData)

          // 초기 탭 상태 설정
          const initialTabs: { [memberId: string]: string } = {}
          photobookData.members.forEach(member => {
            initialTabs[member.id] = 'smile'
          })
          setActiveTabs(initialTabs)

          // 웃음탐지 상태 확인
          await checkSmileDetectionStatus(id)
        }
      } catch (err) {
        console.error('아카이브 상세 로딩 에러:', err)
        setError('아카이브 정보를 불러오는데 실패했습니다.')
      } finally {
        setLoading(false)
      }
    }

    fetchArchiveDetail()
  }, [id])

  // 웃음탐지 상태 확인 및 모달 표시
  const checkSmileDetectionStatus = async (photobookId: string) => {
    try {
      // 실제 API만 사용
      const smileStatusResponse = await archiveAPI.getSmileStatus(photobookId)
      console.log('웃음탐지 상태 (실제 API):', smileStatusResponse)
      
      if (smileStatusResponse.isSuccess) {
        // API 응답 형식에 맞게 처리: result가 boolean 또는 배열일 수 있음
        const isSmileCompleted = Array.isArray(smileStatusResponse.result) 
          ? smileStatusResponse.result.length > 0 
          : smileStatusResponse.result === true
        
        if (isSmileCompleted) {
          // 웃음탐지가 완료된 경우 - 최종 이미지 조회
          console.log('웃음탐지 완료 - 최종 이미지 조회')
          await loadSmileFinalImages(photobookId)
          // 첫 번째 멤버 섹션으로 스크롤
          if (photobookData && photobookData.members.length > 0) {
            setActiveSection(`member-${photobookData.members[0].id}`)
          }
        } else {
          // 웃음탐지가 완료되지 않은 경우 - 바로 선택 모달 띄우기
          console.log('웃음탐지 미완료 - 바로 선택 모달 띄우기')
          setShowSmileDetectionModal(true)
        }
      } else {
        console.error('웃음탐지 상태 조회 실패:', smileStatusResponse.message)
        // 에러가 발생해도 첫 번째 멤버 섹션으로 스크롤 (기본 동작)
        if (photobookData && photobookData.members.length > 0) {
          setActiveSection(`member-${photobookData.members[0].id}`)
        }
      }
    } catch (err) {
      console.error('웃음탐지 상태 확인 중 에러:', err)
      // 에러가 발생해도 첫 번째 멤버 섹션으로 스크롤 (기본 동작)
      if (photobookData && photobookData.members.length > 0) {
        setActiveSection(`member-${photobookData.members[0].id}`)
      }
    }
  }



  // 웃음탐지 최종 이미지 로드
  const loadSmileFinalImages = async (photobookId: string) => {
    try {
      // 실제 API만 사용
      const finalResponse = await archiveAPI.getSmileFinal(photobookId)
      console.log('웃음탐지 최종 이미지 (실제 API):', finalResponse)

      if (finalResponse.isSuccess) {
        // 최종 이미지를 멤버별로 매핑하여 저장 (null 값 제외)
        const finalImages: { [memberId: string]: string } = {}
        finalResponse.result.forEach((item: { artistUuid: string; finalImageUrl: string | null }) => {
          if (item.finalImageUrl) {  // null이 아닌 경우만 저장
            finalImages[item.artistUuid] = item.finalImageUrl
          }
        })
        
        console.log('매핑된 최종 이미지:', finalImages)
        
        // photobookData의 멤버들에 최종 이미지 추가
        setPhotobookData(prevData => {
          if (!prevData) return prevData
          
          const updatedMembers = prevData.members.map(member => ({
            ...member,
            smileDetectionPhotos: finalImages[member.id] ? [
              {
                id: `smile-${member.id}`,
                url: finalImages[member.id],
                memberId: member.id,
                timestamp: new Date().toISOString()
              }
            ] : []
          }))
          
          console.log('업데이트된 멤버들:', updatedMembers.map(m => ({ 
            name: m.name, 
            smileDetectionPhotos: m.smileDetectionPhotos 
          })))
          
          return {
            ...prevData,
            members: updatedMembers
          }
        })
      } else {
        console.error('웃음탐지 최종 이미지 로드 실패:', finalResponse.message)
      }
    } catch (err) {
      console.error('웃음탐지 최종 이미지 로드 중 에러:', err)
    }
  }

  // 실시간 기념사진 로드 (멤버별)
  const loadLivePhotos = async (photobookId: string, memberId: string) => {
    try {
      console.log('실시간 기념사진 API 호출:', { photobookId, artistUuid: memberId })
      const liveResponse = await archiveAPI.getLivePhotos(photobookId, memberId)
      console.log('실시간 기념사진 (실제 API):', liveResponse)

      if (liveResponse.isSuccess && photobookData) {
        // 실시간 사진을 멤버별로 매핑하여 저장
        const livePhotos = liveResponse.result.livePhotoList.map(item => ({
          id: `live-${item.artistUuid}-${Date.now()}`,
          url: item.imageUrl,
          memberId: item.artistUuid,
          timestamp: new Date().toISOString()
        }))

        const updatedMembers = photobookData.members.map(member => {
          if (member.id === memberId) {
            return {
              ...member,
              realtimePhotos: livePhotos
            }
          }
          return member
        })

        setPhotobookData({
          ...photobookData,
          members: updatedMembers
        })
      } else {
        console.error('실시간 기념사진 로드 실패:', liveResponse.message)
      }
    } catch (err) {
      console.error('실시간 기념사진 로드 중 에러:', err)
    }
  }

  // 전체 영상 로드 (멤버별)
  const loadVideos = async (photobookId: string, memberId: string) => {
    try {
      console.log('전체 영상 API 호출:', { photobookId, artistUuid: memberId })
      const videoResponse = await archiveAPI.getVideos(photobookId, memberId)
      console.log('전체 영상 (실제 API):', videoResponse)

      if (videoResponse.isSuccess && photobookData) {
                 // 영상을 멤버별로 매핑하여 저장
         const videos = videoResponse.result.map(item => ({
           id: `video-${item.videoRecordingId}`,
           url: item.fileUrl,
           memberId: item.artistUuid,
           duration: item.duration,
           timestamp: new Date().toISOString(),
           thumbnailUrl: item.thumbnailUrl || undefined
         }))

        const updatedMembers = photobookData.members.map(member => {
          if (member.id === memberId) {
            return {
              ...member,
              videos: videos
            }
          }
          return member
        })

        setPhotobookData({
          ...photobookData,
          members: updatedMembers
        })
      } else {
        console.error('전체 영상 로드 실패:', videoResponse.message)
      }
    } catch (err) {
      console.error('전체 영상 로드 중 에러:', err)
    }
  }







  const handleVideoEdit = (videoUrl: string) => {
    setCurrentVideoUrl(videoUrl)
    setShowVideoEditModal(true)
  }

  const handleVideoEditSave = (startTime: number, endTime: number) => {
    console.log('영상 편집 구간 저장:', { startTime, endTime })
    // TODO: 실제 API 호출로 편집된 구간 저장
  }

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId)
    const element = document.getElementById(sectionId)
    if (element) {
      // 멤버별 콘텐츠 박스의 높이만큼 오프셋을 추가하여 스크롤 위치 조정
      const offset = 140 // 멤버별 콘텐츠 박스 높이 + 여백
      const elementPosition = element.offsetTop - offset
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      })
    }
  }

  const setActiveTab = (memberId: string, tab: string) => {
    setActiveTabs((prev) => ({
      ...prev,
      [memberId]: tab,
    }))

    // 웃음탐지 네컷사진 탭을 클릭했을 때 해당 멤버의 웃음탐지 이미지 로드
    if (tab === 'smile' && id) {
      loadSmileFinalImages(id)
    }

    // 실시간 기념사진 탭을 클릭했을 때 해당 멤버의 실시간 사진 로드
    if (tab === 'realtime' && id) {
      loadLivePhotos(id, memberId)
    }

    // 전체 영상 다시보기 탭을 클릭했을 때 해당 멤버의 영상 로드
    if (tab === 'video' && id) {
      loadVideos(id, memberId)
    }
  }

  // 이미지 확대 모달 열기
  const handleImageZoom = (images: Array<{ url: string; alt: string }>, initialIndex: number = 0) => {
    setZoomedImages(images)
    setZoomedImageIndex(initialIndex)
    setShowImageZoomModal(true)
  }

  // 이미지 확대 모달 닫기
  const handleImageZoomClose = () => {
    setShowImageZoomModal(false)
    setZoomedImages([])
    setZoomedImageIndex(0)
  }

  // 이미지 확대 모달에서 네비게이션
  const handleImageZoomNavigate = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setZoomedImageIndex(prev => Math.max(0, prev - 1))
    } else {
      setZoomedImageIndex(prev => Math.min(zoomedImages.length - 1, prev + 1))
    }
  }

  const navigatePhotos = (memberId: string, direction: 'prev' | 'next') => {
    const member = photobookData?.members.find((m) => m.id === memberId)
    if (!member?.realtimePhotos) return

    const currentIndex = photoIndices[memberId] || 0
    const totalPhotos = member.realtimePhotos.length

    let newIndex: number
    if (direction === 'prev') {
      newIndex = Math.max(0, currentIndex - 1)
    } else {
      newIndex = Math.min(totalPhotos - 1, currentIndex + 1)
    }

    setPhotoIndices((prev) => ({
      ...prev,
      [memberId]: newIndex,
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fcff] to-[#dce8fe] pt-nav flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F56386] mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fcff] to-[#dce8fe] pt-nav flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            오류가 발생했습니다
          </h3>
          <p className="text-gray-500 mb-4">{error}</p>
                     <button
             onClick={() => window.location.reload()}
             className="bg-[#F56386] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e54b6b] transition-all duration-300"
           >
             다시 시도
           </button>
        </div>
      </div>
    )
  }

  if (!photobookData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fcff] to-[#dce8fe] pt-nav flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">포토북을 찾을 수 없습니다.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fcff] to-[#dce8fe] pt-nav">
                            {/* 웃음탐지 네컷사진 선택 모달 */}
        {photobookData && (
          <SmileDetectionModal
            isOpen={showSmileDetectionModal}
            onClose={() => setShowSmileDetectionModal(false)}
            photobookId={id || ''}
            members={photobookData.members}
            eventTitle={photobookData.eventTitle}
            eventImageUrl={photobookData.eventImageUrl}
            onSmileDetectionComplete={() => {
              console.log('웃음탐지 완료 - 이미지 다시 로드')
              if (id) {
                loadSmileFinalImages(id)
              }
            }}
          />
        )}

      {/* 영상 편집 모달 */}
      <VideoEditModal
        isOpen={showVideoEditModal}
        onClose={() => setShowVideoEditModal(false)}
        onSave={handleVideoEditSave}
        videoUrl={currentVideoUrl}
      />

      {/* 최종 결과 모달 */}
      {showFinalResult && photobookData && photobookData.members && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col">
            {/* 헤더 */}
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">
                  {photobookData.eventTitle} - 최종 웃음탐지 네컷사진
                </h2>
                <button
                  onClick={() => setShowFinalResult(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* 멤버별 네컷사진 */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="grid grid-cols-1 gap-8 max-w-2xl mx-auto">
                {photobookData.members?.map((member) => (
                  <div key={member.id} className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">
                      {member.name}
                    </h3>
                    {member.smileDetectionPhotos &&
                    member.smileDetectionPhotos.length > 0 ? (
                      <div className="bg-white p-6 shadow-lg">
                        <div className="bg-white p-4 shadow-inner">
                          <div className="bg-gray-100 overflow-hidden">
                            <div
                              className="grid grid-cols-1 gap-1 h-full"
                              style={{ gridTemplateRows: 'repeat(4, 1fr)' }}
                            >
                              {Array.from({ length: 4 }).map((_, index) => {
                                const photo =
                                  member.smileDetectionPhotos?.[index]
                                return (
                                  <div
                                    key={photo ? photo.id : `empty-${index}`}
                                    className="relative"
                                  >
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
            <div className="p-6 border-t border-gray-200 flex-shrink-0">
              <div className="flex justify-center">
                                 <button
                   onClick={() => setShowFinalResult(false)}
                   className="px-8 py-3 bg-[#F56386] text-white rounded-lg font-semibold hover:bg-[#e54b6b] transition-colors"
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
               <Link
                 to="/archive"
                 className="hover:text-[#F56386] transition-colors"
               >
                 아카이브
               </Link>
             </li>
            <li>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </li>
            <li className="text-gray-900 font-medium">
              {photobookData.eventTitle}
            </li>
          </ol>
        </nav>

        {/* 포토북 타이틀 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {photobookData.eventTitle}
          </h1>
          {/* <p className="text-gray-600 mb-2">너와 나, 그 역사적인 아카이브</p> */}
          <p className="text-sm text-gray-500">{photobookData.eventDate}</p>
        </div>

        {/* 메인 콘텐츠 영역 */}
        <div className="flex gap-8">
                     {/* 좌측 멤버 인덱스 */}
           <div className="w-48 flex-shrink-0">
                           <div className="bg-white rounded-lg shadow-lg p-6 sticky top-28">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                멤버별 콘텐츠
              </h2>
                             <div className="flex flex-col gap-2">
                 {photobookData.members?.map((member) => (
                   <button
                     key={member.id}
                     onClick={() => scrollToSection(`member-${member.id}`)}
                     className={`text-left p-3 rounded-lg transition-all duration-200 ${
                       activeSection === `member-${member.id}`
                         ? 'bg-[#F56386] text-white shadow-lg'
                         : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                     }`}
                   >
                     <div className="flex items-center gap-3">
                       {member.profileImageUrl && !member.profileImageUrl.includes('example.com') ? (
                         <img
                           src={member.profileImageUrl}
                           alt={member.name}
                           className="w-8 h-8 rounded-full object-cover"
                           onError={(e) => {
                             // 이미지 로드 실패 시 기본 아이콘으로 대체
                             const target = e.target as HTMLImageElement;
                             target.style.display = 'none';
                             const parent = target.parentElement;
                             if (parent) {
                               const fallback = parent.querySelector('.profile-fallback') as HTMLElement;
                               if (fallback) {
                                 fallback.style.display = 'flex';
                               }
                             }
                           }}
                         />
                       ) : null}
                       <div className={`w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center profile-fallback ${member.profileImageUrl && !member.profileImageUrl.includes('example.com') ? 'hidden' : ''}`}>
                         <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                         </svg>
                       </div>
                       <div className="font-medium">{member.name}</div>
                     </div>
                   </button>
                 ))}
               </div>
            </div>
          </div>

          {/* 우측 콘텐츠 영역 */}
          <div className="flex-1">
            {photobookData.members?.map((member) => (
              <div key={member.id} id={`member-${member.id}`} className="mb-12">
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">
                    {member.name}
                  </h3>

                  {/* 탭 네비게이션 */}
                                     <div className="flex border-b border-gray-200 mb-6">
                     <button
                       onClick={() => setActiveTab(member.id, 'smile')}
                       className={`px-6 py-3 font-medium transition-colors ${
                         activeTabs[member.id] === 'smile'
                           ? 'border-b-2 border-[#F56386] text-[#F56386]'
                           : 'text-gray-500 hover:text-gray-700'
                       }`}
                     >
                       웃음탐지 네컷사진
                     </button>
                     <button
                       onClick={() => setActiveTab(member.id, 'realtime')}
                       className={`px-6 py-3 font-medium transition-colors ${
                         activeTabs[member.id] === 'realtime'
                           ? 'border-b-2 border-[#F56386] text-[#F56386]'
                           : 'text-gray-500 hover:text-gray-700'
                       }`}
                     >
                       실시간 기념 사진
                     </button>
                     <button
                       onClick={() => setActiveTab(member.id, 'video')}
                       className={`px-6 py-3 font-medium transition-colors ${
                         activeTabs[member.id] === 'video'
                           ? 'border-b-2 border-[#F56386] text-[#F56386]'
                           : 'text-gray-500 hover:text-gray-700'
                       }`}
                     >
                       전체 영상 다시보기
                     </button>
                   </div>

                  {/* 탭 콘텐츠 */}
                  <div className="relative">
                    {/* 웃음탐지 네컷사진 탭 */}
                    {activeTabs[member.id] === 'smile' && (
                      <div>
                        {member.smileDetectionPhotos &&
                        member.smileDetectionPhotos.length > 0 ? (
                          <div>
                            {member.smileDetectionPhotos.map((photo) => (
                              <div key={photo.id} className="relative">
                                <img
                                  src={photo.url}
                                  alt="웃음탐지 네컷사진"
                                  className="w-full h-auto object-contain cursor-pointer hover:opacity-90 transition-opacity"
                                  style={{ maxHeight: 'calc(100vh - 400px)' }}
                                  onClick={() => handleImageZoom([{ url: photo.url, alt: `웃음탐지 네컷사진 - ${member.name}` }])}
                                />
                              </div>
                            ))}
                                                         <div className="mt-4 text-center">
                               <span className="text-sm text-gray-600 bg-[#F56386]/10 px-3 py-1 rounded-full">
                                 웃음탐지로 선택된 네컷사진
                               </span>
                             </div>
                          </div>
                        ) : (
                          <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
                            <svg
                              className="w-12 h-12 mx-auto mb-4 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <p>웃음탐지 네컷사진이 선택되지 않았습니다.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 실시간 기념 사진 탭 */}
                    {activeTabs[member.id] === 'realtime' && (
                      <div>
                        {member.realtimePhotos &&
                        member.realtimePhotos.length > 0 ? (
                          <div className="relative">
                            {/* 현재 사진 표시 */}
                            <div className="relative">
                              <img
                                src={
                                  member.realtimePhotos[
                                    photoIndices[member.id] || 0
                                  ]?.url
                                }
                                alt="실시간 사진"
                                className="w-full h-auto max-h-96 object-contain cursor-pointer hover:opacity-90 transition-opacity"
                                onClick={() => {
                                  if (member.realtimePhotos && member.realtimePhotos.length > 0) {
                                    const images = member.realtimePhotos.map(photo => ({
                                      url: photo.url,
                                      alt: `실시간 기념사진 - ${member.name}`
                                    }))
                                    handleImageZoom(images, photoIndices[member.id] || 0)
                                  }
                                }}
                              />
                              
                              {/* 좌우 이동 버튼 (이미지 중간 높이) */}
                              {member.realtimePhotos.length > 1 && (
                                <>
                                  {/* 이전 버튼 */}
                                                                     <button
                                     onClick={() =>
                                       navigatePhotos(member.id, 'prev')
                                     }
                                     disabled={
                                       (photoIndices[member.id] || 0) === 0
                                     }
                                     className="absolute left-4 top-1/2 transform -translate-y-1/2 p-3 bg-[#F56386] text-white rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#e54b6b] transition-colors z-10"
                                   >
                                    <svg
                                      className="w-6 h-6"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 19l-7-7 7-7"
                                      />
                                    </svg>
                                  </button>

                                  {/* 다음 버튼 */}
                                                                     <button
                                     onClick={() =>
                                       navigatePhotos(member.id, 'next')
                                     }
                                     disabled={
                                       (photoIndices[member.id] || 0) ===
                                       (member.realtimePhotos?.length || 1) - 1
                                     }
                                     className="absolute right-4 top-1/2 transform -translate-y-1/2 p-3 bg-[#F56386] text-white rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#e54b6b] transition-colors z-10"
                                   >
                                    <svg
                                      className="w-6 h-6"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 5l7 7-7 7"
                                      />
                                    </svg>
                                  </button>
                                </>
                              )}
                            </div>

                            {/* 페이지네이션 정보 */}
                            {member.realtimePhotos.length > 1 && (
                                                           <div className="mt-4 text-center">
                               <span className="text-sm text-gray-600 bg-[#F56386]/10 px-3 py-1 rounded-full">
                                 {photoIndices[member.id] + 1 || 1} /{' '}
                                 {member.realtimePhotos.length}
                               </span>
                             </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                            <svg
                              className="w-12 h-12 mx-auto mb-4 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <p>실시간 기념 사진이 없습니다.</p>
                          </div>
                        )}
                      </div>
                    )}

                                         {/* 전체 영상 다시보기 탭 */}
                     {activeTabs[member.id] === 'video' && (
                       <div>
                         {member.videos && member.videos.length > 0 ? (
                           <div>
                             {member.videos.map((video, index) => (
                               <div key={video.id} className="mb-6">
                                 <div className="aspect-video rounded-lg overflow-hidden shadow-md mb-4 relative">
                                   <video
                                     src={video.url}
                                     controls
                                     className="w-full h-full object-cover"
                                     poster={video.thumbnailUrl || undefined}
                                   >
                                     브라우저가 비디오를 지원하지 않습니다.
                                   </video>
                                   {/* 재생 버튼 오버레이 */}
                                   <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                     <div className="bg-black bg-opacity-30 rounded-full p-3">
                                       <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                         <path d="M8 5v14l11-7z"/>
                                       </svg>
                                     </div>
                                   </div>
                                 </div>
                                 <div className="flex justify-between items-center mb-4">
                                   <div className="text-sm text-gray-600">
                                     영상 {index + 1} • {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                                   </div>
                                                                       <button
                                      onClick={() => handleVideoEdit(video.url)}
                                      className="px-4 py-2 bg-[#F56386] text-white rounded-lg font-semibold hover:bg-[#e54b6b] transition-colors text-sm"
                                    >
                                      편집
                                    </button>
                                 </div>
                               </div>
                             ))}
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
                     )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 이미지 확대 모달 */}
      <ImageZoomModal
        isOpen={showImageZoomModal}
        onClose={handleImageZoomClose}
        images={zoomedImages}
        currentIndex={zoomedImageIndex}
        onNavigate={handleImageZoomNavigate}
      />
    </div>
  )
}

export default PhotobookDetailPage
