import React, { useCallback, useRef } from 'react'

interface ArtistFieldsProps {
  groupName: string
  artistImage?: string
  onFieldChange: (field: string, value: string | File) => void
}

const ArtistFields: React.FC<ArtistFieldsProps> = ({
  groupName,
  artistImage,
  onFieldChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onFieldChange('artistImage', file)
    }
  }, [onFieldChange])

  const handleImageClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">아티스트 정보</h2>
      
      {/* 그룹명 (수정 불가) */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          그룹명
        </label>
        <input
          type="text"
          value={groupName}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500 mt-1">그룹명은 수정할 수 없습니다.</p>
      </div>

      {/* 아티스트 사진 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          아티스트 사진
        </label>
        
        <div className="flex items-center space-x-4">
          {/* 현재 이미지 표시 */}
          {artistImage && (
            <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-300">
              <img
                src={artistImage}
                alt="아티스트 사진"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          {/* 이미지 업로드 버튼 */}
          <button
            type="button"
            onClick={handleImageClick}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {artistImage ? '사진 변경' : '사진 업로드'}
          </button>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
        />
        
        <p className="text-xs text-gray-500 mt-1">
          JPG, PNG, GIF 파일만 업로드 가능합니다. (최대 5MB)
        </p>
      </div>
    </div>
  )
}

export default ArtistFields 