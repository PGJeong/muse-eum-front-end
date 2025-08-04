import React, { useCallback } from 'react'
import SelectField from '@/components/forms/SelectField'

interface FanFieldsProps {
  language: string
  birthDate: string
  phone: string
  onFieldChange: (field: string, value: string) => void
}

const LANGUAGE_OPTIONS = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'zh', label: '中文' }
]

const FanFields: React.FC<FanFieldsProps> = ({
  language,
  birthDate,
  phone,
  onFieldChange
}) => {
  const handleLanguageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    onFieldChange('language', e.target.value)
  }, [onFieldChange])

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">팬 정보</h2>
      
      {/* 언어 선택 */}
      <div className="mb-4">
        <SelectField
          label="언어"
          name="language"
          value={language}
          onChange={handleLanguageChange}
          options={LANGUAGE_OPTIONS}
          placeholder="언어를 선택하세요"
        />
      </div>

      {/* 생년월일 (수정 불가) */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          생년월일
        </label>
        <input
          type="text"
          value={birthDate}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500 mt-1">생년월일은 수정할 수 없습니다.</p>
      </div>

      {/* 휴대폰 번호 (수정 불가) */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          휴대폰 번호
        </label>
        <input
          type="text"
          value={phone}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500 mt-1">휴대폰 번호는 수정할 수 없습니다.</p>
      </div>
    </div>
  )
}

export default FanFields 