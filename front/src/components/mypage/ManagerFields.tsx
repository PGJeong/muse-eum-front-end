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

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 mb-8 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mr-4">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
          매니저 정보
        </h2>
      </div>
      
      <div className="space-y-6">
        {/* 소속사명 */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            소속사명
          </label>
          <input
            id="agencyName"
            name="agencyName"
            type="text"
            value={agencyName || ''}
            onChange={handleAgencyNameChange}
            placeholder="소속사명을 입력하세요"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all duration-200"
          />
        </div>

        {/* 그룹명 */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            그룹명
          </label>
          <input
            id="groupName"
            name="groupName"
            type="text"
            value={groupName || ''}
            onChange={handleGroupNameChange}
            placeholder="그룹명을 입력하세요"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all duration-200"
          />
        </div>

        {/* 프로필 이미지 */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            프로필 이미지
          </label>
          
          <div className="flex items-center space-x-6">
            {/* 현재 이미지 표시 */}
            {(selectedImage || profileImg) && (
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-gray-200 shadow-lg">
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
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                {selectedImage || profileImg ? '이미지 변경' : '이미지 업로드'}
              </div>
            </button>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          
          <p className="text-xs text-gray-500 mt-3 flex items-center">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            JPG, PNG, GIF 파일만 업로드 가능합니다. (최대 5MB)
          </p>
        </div>
      </div>
    </div>
  )
}

export default ManagerFields 