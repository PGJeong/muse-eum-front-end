import React from 'react'

interface MyPageLayoutProps {
  children: React.ReactNode
}

const MyPageLayout: React.FC<MyPageLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 pt-nav">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">마이페이지</h1>
          {children}
        </div>
      </div>
    </div>
  )
}

export default MyPageLayout 