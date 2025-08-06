import React, { useState, useEffect } from 'react'

interface VideoEditModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (startTime: number, endTime: number) => void
  videoUrl: string
}

const VideoEditModal: React.FC<VideoEditModalProps> = ({ isOpen, onClose, onSave, videoUrl }) => {
  const [startTime, setStartTime] = useState(0)
  const [endTime, setEndTime] = useState(0)
  const [duration, setDuration] = useState(0)
  // 드래그 상태 관리 (현재 사용하지 않음)
  // const [isDraggingStart, setIsDraggingStart] = useState(false)
  // const [isDraggingEnd, setIsDraggingEnd] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setStartTime(0)
      setEndTime(0)
    }
  }, [isOpen])

  const handleVideoLoad = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    setDuration(e.currentTarget.duration)
    setEndTime(e.currentTarget.duration)
  }

  const handleSliderChange = (type: 'start' | 'end', value: number) => {
    if (type === 'start') {
      setStartTime(Math.min(value, endTime - 1))
    } else {
      setEndTime(Math.max(value, startTime + 1))
    }
  }

  const handleSave = () => {
    onSave(startTime, endTime)
    onClose()
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-11/12 max-w-4xl max-h-[90vh] flex flex-col">
        {/* 헤더 */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">영상 편집</h2>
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

        {/* 영상 플레이어 */}
        <div className="p-6 flex-1">
          <div className="aspect-video rounded-lg overflow-hidden shadow-md mb-6">
            <video
              src={videoUrl}
              controls
              className="w-full h-full object-cover"
              onLoadedMetadata={handleVideoLoad}
            >
              브라우저가 비디오를 지원하지 않습니다.
            </video>
          </div>

          {/* 편집 컨트롤 */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">구간 선택</h3>
              <div className="relative bg-gray-200 rounded-lg h-8 mb-4">
                {/* 시작 포인터 */}
                <div
                  className="absolute top-0 w-4 h-8 bg-blue-500 cursor-pointer rounded"
                  style={{ left: `${(startTime / duration) * 100}%` }}
                  // onMouseDown={() => setIsDraggingStart(true)}
                />
                {/* 끝 포인터 */}
                <div
                  className="absolute top-0 w-4 h-8 bg-red-500 cursor-pointer rounded"
                  style={{ left: `${(endTime / duration) * 100}%` }}
                  // onMouseDown={() => setIsDraggingEnd(true)}
                />
                {/* 선택된 구간 */}
                <div
                  className="absolute top-0 h-8 bg-purple-300 opacity-50"
                  style={{
                    left: `${(startTime / duration) * 100}%`,
                    width: `${((endTime - startTime) / duration) * 100}%`
                  }}
                />
              </div>

              {/* 시간 표시 */}
              <div className="flex justify-between text-sm text-gray-600">
                <span>시작: {formatTime(startTime)}</span>
                <span>끝: {formatTime(endTime)}</span>
                <span>길이: {formatTime(endTime - startTime)}</span>
              </div>
            </div>

            {/* 수동 입력 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">시작 시간 (초)</label>
                <input
                  type="number"
                  min="0"
                  max={duration}
                  value={startTime}
                  onChange={(e) => handleSliderChange('start', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">끝 시간 (초)</label>
                <input
                  type="number"
                  min="0"
                  max={duration}
                  value={endTime}
                  onChange={(e) => handleSliderChange('end', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              구간 저장
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VideoEditModal 