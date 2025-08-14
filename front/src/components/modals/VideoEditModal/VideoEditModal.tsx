import React, { useState, useEffect, useRef } from 'react'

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
  const [isDraggingStart, setIsDraggingStart] = useState(false)
  const [isDraggingEnd, setIsDraggingEnd] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const sliderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setStartTime(0)
      setEndTime(0)
    }
  }, [isOpen])

  const handleVideoLoad = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget
    setDuration(video.duration)
    setEndTime(video.duration)
  }

  const handleSliderChange = (type: 'start' | 'end', value: number) => {
    if (type === 'start') {
      const newStartTime = Math.min(value, endTime - 1)
      setStartTime(newStartTime)
      if (videoRef.current) {
        videoRef.current.currentTime = newStartTime
      }
    } else {
      const newEndTime = Math.max(value, startTime + 1)
      setEndTime(newEndTime)
      if (videoRef.current) {
        videoRef.current.currentTime = newEndTime
      }
    }
  }

  const handleMouseDown = (type: 'start' | 'end') => {
    if (type === 'start') {
      setIsDraggingStart(true)
    } else {
      setIsDraggingEnd(true)
    }
    // 드래그 시작 시 마우스 이벤트 전파 방지
    event?.preventDefault()
    event?.stopPropagation()
  }

  const handleMouseMove = (e: React.MouseEvent | MouseEvent) => {
    if (!sliderRef.current || (!isDraggingStart && !isDraggingEnd)) return

    const rect = sliderRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(1, x / rect.width))
    const time = percentage * duration

    if (isDraggingStart) {
      handleSliderChange('start', time)
    } else if (isDraggingEnd) {
      handleSliderChange('end', time)
    }
  }

  const handleMouseUp = () => {
    setIsDraggingStart(false)
    setIsDraggingEnd(false)
  }

  useEffect(() => {
    if (isDraggingStart || isDraggingEnd) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDraggingStart, isDraggingEnd, duration])

  const handleSave = () => {
    onSave(startTime, endTime)
    onClose()
  }

  const handleDownload = async () => {
    if (!videoRef.current) return

    setIsProcessing(true)
    try {
      // Canvas를 사용하여 비디오 구간을 추출
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas context를 가져올 수 없습니다.')

      const video = videoRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // MediaRecorder를 사용하여 구간 녹화
      const stream = (video as any).captureStream()
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      })

      const chunks: Blob[] = []
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `edited_video_${Date.now()}.webm`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        setIsProcessing(false)
      }

      // 구간 녹화 시작
      video.currentTime = startTime
      mediaRecorder.start()
      
      // 구간이 끝나면 녹화 중지
      const checkTime = () => {
        if (video.currentTime >= endTime) {
          mediaRecorder.stop()
        } else {
          requestAnimationFrame(checkTime)
        }
      }
      checkTime()

    } catch (error) {
      console.error('비디오 다운로드 중 오류:', error)
      alert('비디오 다운로드 중 오류가 발생했습니다.')
      setIsProcessing(false)
    }
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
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
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="aspect-video rounded-lg overflow-hidden shadow-md mb-6">
            <video
              ref={videoRef}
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
              <div 
                ref={sliderRef}
                className="relative bg-gray-200 rounded-lg h-12 mb-4 cursor-pointer"
                onMouseMove={handleMouseMove}
              >
                {/* 시작 포인터 */}
                <div
                  className="absolute top-0 w-6 h-12 bg-blue-500 cursor-ew-resize rounded-l flex items-center justify-center z-10"
                  style={{ left: `${(startTime / duration) * 100}%` }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleMouseDown('start')
                  }}
                >
                  <div className="w-1 h-6 bg-white rounded"></div>
                </div>
                
                {/* 끝 포인터 */}
                <div
                  className="absolute top-0 w-6 h-12 bg-red-500 cursor-ew-resize rounded-r flex items-center justify-center z-10"
                  style={{ left: `${(endTime / duration) * 100}%` }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleMouseDown('end')
                  }}
                >
                  <div className="w-1 h-6 bg-white rounded"></div>
                </div>
                
                {/* 선택된 구간 */}
                <div
                  className="absolute top-0 h-12 bg-purple-300 opacity-50"
                  style={{
                    left: `${(startTime / duration) * 100}%`,
                    width: `${((endTime - startTime) / duration) * 100}%`
                  }}
                />
                
                {/* 시간 마커 */}
                <div className="absolute bottom-0 left-0 right-0 h-4 flex justify-between text-xs text-gray-600 px-2">
                  <span>{formatTime(0)}</span>
                  <span>{formatTime(duration / 2)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* 시간 표시 */}
              <div className="flex justify-between text-sm text-gray-600 mb-4">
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
                  step="0.1"
                  value={startTime.toFixed(1)}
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
                  step="0.1"
                  value={endTime.toFixed(1)}
                  onChange={(e) => handleSliderChange('end', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* 사용법 안내 */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-2">사용법</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• 파란색 포인터를 드래그하여 시작 시간을 설정하세요</li>
                <li>• 빨간색 포인터를 드래그하여 끝 시간을 설정하세요</li>
                <li>• 드래그 시 동영상이 해당 시간으로 이동합니다</li>
                <li>• 구간을 설정한 후 다운로드 버튼을 클릭하세요</li>
              </ul>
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
            <button
              onClick={handleDownload}
              disabled={isProcessing || endTime <= startTime}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  처리 중...
                </div>
              ) : (
                '다운로드'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VideoEditModal 