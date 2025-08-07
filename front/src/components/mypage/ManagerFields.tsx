import React, { useCallback, useRef, useState } from 'react'
import FormField from '@/components/forms/FormField'

interface ManagerFieldsProps {
  agencyName: string | undefined
  groupName: string | undefined
  profileImg?: string
  onFieldChange: (field: string, value: string | File) => void
}

const ManagerFields: React.FC<ManagerFieldsProps> = ({
  agencyName,
  groupName,
  profileImg,
  onFieldChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)

  const handleAgencyNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onFieldChange('agencyName', e.target.value)
  }, [onFieldChange])

  const handleGroupNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onFieldChange('groupName', e.target.value)
  }, [onFieldChange])

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedImage(file)
      onFieldChange('profileImg', file)
    }
  }, [onFieldChange])

  const handleImageClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  // 이미지가 선택되지 않았고 기존 이미지가 있으면 기존 이미지 URL을 유지
  const handleFormSubmit = useCallback(() => {
    if (!selectedImage && profileImg) {
      onFieldChange('profileImg', profileImg)
    }
  }, [selectedImage, profileImg, onFieldChange])

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">매니저 정보</h2>
      
      {/* 소속사명 */}
      <div className="mb-4">
        <FormField
          id="agencyName"
          label="소속사명"
          name="agencyName"
          type="text"
          value={agencyName || ''}
          onChange={handleAgencyNameChange}
          placeholder="소속사명을 입력하세요"
        />
      </div>

      {/* 그룹명 */}
      <div className="mb-4">
        <FormField
          id="groupName"
          label="그룹명"
          name="groupName"
          type="text"
          value={groupName || ''}
          onChange={handleGroupNameChange}
          placeholder="그룹명을 입력하세요"
        />
      </div>

      {/* 프로필 이미지 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          프로필 이미지
        </label>
        
        <div className="flex items-center space-x-4">
          {/* 현재 이미지 표시 */}
          {(selectedImage || profileImg) && (
            <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-300">
              <img
                src={selectedImage ? URL.createObjectURL(selectedImage) : profileImg}
                alt="프로필 이미지"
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
            {selectedImage || profileImg ? '이미지 변경' : '이미지 업로드'}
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

export default ManagerFields 