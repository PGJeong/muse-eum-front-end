import { useState, useEffect } from 'react'

interface SearchBarProps {
  onSearch: (query: string) => void
  placeholder?: string
  className?: string
  debounceMs?: number
  disabled?: boolean
}

const SearchBar = ({
  onSearch,
  placeholder = '',
  className = '',
  debounceMs = 300,
  disabled = false,
}: SearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState('')

  // 디바운스 처리
  useEffect(() => {
    // disabled 상태일 때는 검색 실행 안함
    if (disabled) return

    const timer = setTimeout(() => {
      onSearch(searchQuery)
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [searchQuery, onSearch, debounceMs, disabled])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // disabled 상태일 때는 검색 실행 안함
    if (disabled) return
    onSearch(searchQuery)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // disabled 상태일 때는 입력 변경 안함
    if (disabled) return
    setSearchQuery(e.target.value)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-full max-w-2xl mx-auto ${className}`}
    >
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#562F54] focus:border-[#562F54] transition-all ${
            disabled
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed opacity-60'
              : 'bg-white text-gray-900 hover:border-gray-400'
          }`}
        />
        <button
          type="submit"
          disabled={disabled}
          className={`absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1 rounded-md transition-colors ${
            disabled
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
              : 'bg-[#562F54] text-white hover:bg-[#462444] active:bg-[#361934]'
          }`}
        >
          검색
        </button>
      </div>
    </form>
  )
}

export default SearchBar
