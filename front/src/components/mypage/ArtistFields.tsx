import React from 'react'

interface ArtistFieldsProps {
  groupName: string
  artistImage?: string
}

const ArtistFields: React.FC<ArtistFieldsProps> = ({
  groupName,
  artistImage
}) => {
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
      </div>

      {/* 아티스트 사진 (수정 불가) */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          사진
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

        </div>
        
        <p className="text-xs text-gray-500 mt-1">
          아티스트 계정은 마이페이지에서 정보 수정이 불가능합니다.
        </p>
      </div>
    </div>
  )
}

export default ArtistFields 