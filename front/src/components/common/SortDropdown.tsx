import { useState, useRef, useEffect } from 'react'
import type { SortOption, SortConfig } from '@/types/common'

interface SortDropdownProps {
  value: SortOption
  options: SortConfig[]
  onChange: (value: SortOption) => void
  disabled?: boolean
  className?: string
}

const SortDropdown = ({
  value,
  options,
  onChange,
  disabled = false,
  className = '',
}: SortDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // 현재 선택된 옵션 찾기
  const selectedOption = options.find((option) => option.value === value)

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToggle = () => {
    if (disabled) return
    setIsOpen(!isOpen)
  }

  const handleSelect = (option: SortConfig) => {
    if (disabled) return
    onChange(option.value)
    setIsOpen(false)
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* 드롭다운 버튼 */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`w-full h-[42px] px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F56386] focus:border-[#F56386] transition-all flex items-center justify-between ${
          disabled
            ? 'bg-gray-100 text-gray-500 cursor-not-allowed opacity-60'
            : 'bg-white text-gray-900 hover:border-gray-400'
        }`}
      >
        <span className="text-sm font-medium">
          {selectedOption?.label || '정렬 선택'}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* 드롭다운 메뉴 */}
      {isOpen && !disabled && (
        <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleSelect(option)}
                             className={`w-full px-4 py-2 text-left text-sm hover:bg-[#feedf2] hover:text-[#F56386] transition-colors first:rounded-t-lg last:rounded-b-lg ${
                 option.value === value
                   ? 'bg-[#feedf2] text-[#F56386] font-medium'
                   : 'text-gray-700'
               }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default SortDropdown
