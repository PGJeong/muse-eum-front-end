import React from 'react'

interface MyPageLayoutProps {
  children: React.ReactNode
}

const MyPageLayout: React.FC<MyPageLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9F2C9] via-[#FFDEF5] to-[#CCE9FF] pt-nav">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 현대적인 헤더 섹션 */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent mb-4">
              마이페이지
            </h1>
            <p className="text-gray-600 text-lg">
              프로필 정보를 관리하고 계정 설정을 변경하세요
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

export default MyPageLayout 