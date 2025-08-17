import React, { useState, useEffect } from 'react'
import { eventAPI } from '../../../api/event'

interface FrameSelectionStepProps {
  selectedPhotos: string[]
  photobookId: string
  onBack: () => void
  onComplete: (frameConfig: FrameConfig) => void
}

export interface FrameConfig {
  frameColor: 'white' | 'black'
  showEventDate: boolean
  eventDate?: string
}

const FrameSelectionStep: React.FC<FrameSelectionStepProps> = ({
  selectedPhotos,
  photobookId,
  onBack,
  onComplete
}) => {
  const [frameColor, setFrameColor] = useState<'white' | 'black'>('white')
  const [showEventDate, setShowEventDate] = useState(false)
  const [eventDate, setEventDate] = useState<string>('')
  const [loading, setLoading] = useState(false)

  // 이벤트 정보 로드
  useEffect(() => {
    const loadEventInfo = async () => {
      try {
        setLoading(true)
        const response = await eventAPI.getEvent(photobookId)
        if (response.isSuccess && response.result.startAt) {
          const startDate = new Date(response.result.startAt)
          const formattedDate = startDate.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })
          setEventDate(formattedDate)
        }
      } catch (error) {
        console.error('이벤트 정보 로드 실패:', error)
      } finally {
        setLoading(false)
      }
    }

    loadEventInfo()
  }, [photobookId])



  const handleComplete = () => {
    const frameConfig: FrameConfig = {
      frameColor,
      showEventDate,
      eventDate: showEventDate ? eventDate : undefined
    }
    onComplete(frameConfig)
  }

  return (
    <div className="flex gap-6 h-full">
      {/* 왼쪽: 프레임 설정 */}
      <div className="flex-1 flex flex-col">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">프레임 설정</h3>
        
        <div className="space-y-6">
          {/* 프레임 색상 선택 */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3">프레임 색상</h4>
            <div className="flex gap-4">
              <button
                onClick={() => setFrameColor('white')}
                className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                  frameColor === 'white'
                    ? 'border-[#F56386] bg-[#feedf2]'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="bg-white border border-gray-300 w-full h-8 rounded mb-2"></div>
                <span className="text-sm font-medium">흰색</span>
              </button>
              
              <button
                onClick={() => setFrameColor('black')}
                className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                  frameColor === 'black'
                    ? 'border-[#F56386] bg-[#feedf2]'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="bg-gray-800 border border-gray-600 w-full h-8 rounded mb-2"></div>
                <span className="text-sm font-medium">검은색</span>
              </button>
            </div>
          </div>

          {/* 행사일 인쇄 여부 */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3">행사일 표시</h4>
            <div className="flex items-center space-x-3">
                            <input
                type="checkbox"
                id="showEventDate"
                checked={showEventDate}
                onChange={(e) => setShowEventDate(e.target.checked)}
                className="w-4 h-4 text-[#F56386] border-gray-300 rounded focus:ring-[#F56386] checked:bg-[#F56386] checked:border-[#F56386]"
                style={{
                  accentColor: '#F56386'
                }}
              />
              <label htmlFor="showEventDate" className="text-sm text-gray-700">
                프레임 하단에 행사일 표시
              </label>
            </div>
            {showEventDate && eventDate && (
              <p className="text-sm text-gray-500 mt-2">
                표시될 날짜: {eventDate}
              </p>
            )}
            {showEventDate && !eventDate && loading && (
              <p className="text-sm text-gray-500 mt-2">
                이벤트 정보를 불러오는 중...
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 오른쪽: 미리보기 */}
      <div className="w-80 flex-shrink-0">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">미리보기</h3>
        
        <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-lg">
          <div className="aspect-[2/3] bg-gray-100 rounded overflow-hidden">
            {selectedPhotos.length === 4 ? (
              <div className="w-full h-full relative">
                {/* 네컷 프레임 미리보기 */}
                <div 
                  className="w-full h-full"
                  style={{
                    backgroundColor: frameColor,
                    position: 'relative'
                  }}
                >
                  {/* 상단 4장 사진 영역 */}
                  <div className="absolute top-0 left-0 right-0 h-2/5 p-2">
                    <div className="grid grid-cols-1 gap-1 h-full">
                      {selectedPhotos.map((photo, index) => (
                        <div key={index} className="relative">
                          <img
                            src={photo}
                            alt={`선택된 사진 ${index + 1}`}
                            className="w-full h-full object-cover rounded"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 하단 영역 (60% 높이) */}
                  <div 
                    className="absolute bottom-0 left-0 right-0 h-3/5"
                    style={{
                      backgroundColor: frameColor === 'white' ? '#f3f4f6' : '#374151'
                    }}
                  >
                    {showEventDate && eventDate && (
                      <div className="absolute bottom-4 right-4">
                        <span 
                          className="text-xs font-medium"
                          style={{
                            color: frameColor === 'white' ? '#000000' : '#ffffff'
                          }}
                        >
                          {eventDate}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-gray-400 text-sm">4장의 사진이 필요합니다</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="absolute bottom-6 left-6 right-6">
        <div className="flex justify-between items-center">
          <button
            onClick={onBack}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            이전
          </button>
          
          <button
             onClick={handleComplete}
             disabled={selectedPhotos.length !== 4}
             className="px-6 py-2 bg-[#F56386] text-white rounded-lg font-medium hover:bg-[#e55a7a] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
           >
            완료
          </button>
        </div>
      </div>
    </div>
  )
}

export default FrameSelectionStep
