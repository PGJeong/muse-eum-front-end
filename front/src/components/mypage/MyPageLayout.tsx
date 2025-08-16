import React from 'react'

interface MyPageLayoutProps {
  children: React.ReactNode
}

const MyPageLayout: React.FC<MyPageLayoutProps> = ({ children }) => {
  return (
         <div className="min-h-screen bg-gradient-to-br from-[#fffafb] to-[#fff0f3] pt-nav">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 현대적인 헤더 섹션 */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-black mb-4">
              마이페이지
            </h1>
            <p className="text-gray-600 text-lg">
              회원 정보 수정 및 계정 보안 관리
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

export default MyPageLayout 