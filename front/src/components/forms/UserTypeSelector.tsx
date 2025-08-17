import React from 'react'

type UserType = 'fan' | 'manager'

interface UserTypeSelectorProps {
  selectedType: UserType
  onTypeChange: (type: UserType) => void
  disabled?: boolean
}

const UserTypeSelector: React.FC<UserTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
  disabled = false
}) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
      <label className="block text-lg font-semibold text-gray-700 mb-4">
        회원 유형 선택
      </label>
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onTypeChange('fan')}
          disabled={disabled}
          className={`p-6 rounded-xl border-2 transition-all duration-300 ${
            selectedType === 'fan'
              ? 'border-[#F56386] bg-[#feedf2] text-[#F56386] shadow-lg scale-105'
              : 'border-gray-300 bg-white text-gray-700 hover:border-[#F56386] hover:shadow-md'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="text-center">
            <div className="text-2xl mb-2">🎙️</div>
            <div className="text-lg font-semibold">팬</div>
            <div className="text-sm text-gray-500 mt-1">아티스트와 소중한 추억을 남겨요.</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => onTypeChange('manager')}
          disabled={disabled}
          className={`p-6 rounded-xl border-2 transition-all duration-300 ${
            selectedType === 'manager'
              ? 'border-[#F56386] bg-[#feedf2] text-[#F56386] shadow-lg scale-105'
              : 'border-gray-300 bg-white text-gray-700 hover:border-[#F56386] hover:shadow-md'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="text-center">
            <div className="text-2xl mb-2">🎪</div>
            <div className="text-lg font-semibold">매니저</div>
            <div className="text-sm text-gray-500 mt-1">이벤트를 운영하고 관리해요.</div>
          </div>
        </button>
      </div>
    </div>
  )
}

export default UserTypeSelector
