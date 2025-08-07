import React from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'

const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore()
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 animate-fade-in">
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                MUSE:EUM
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              팬과 아티스트가 만나는 특별한 영상통화 플랫폼
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/signup"
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform"
                  >
                    지금 시작하기
                  </Link>
                  <Link
                    to="/events"
                    className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300"
                  >
                    이벤트 둘러보기
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/events"
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform"
                  >
                    이벤트 둘러보기
                  </Link>
                  {user?.role === 'MANAGER' ? (
                    <Link
                      to="/manager/chat"
                      className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300"
                    >
                      1:1 채팅
                    </Link>
                  ) : (
                    <Link
                      to="/enter"
                      className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-purple-600 hover:text-white transition-all duration-300"
                    >
                      입장하기
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              특별한 경험을 만나보세요
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
             MUSE:EUM만의 독특한 기능들로 잊을 수 없는 추억을 만들어보세요
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:scale-105 transform group">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">🎥</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">실시간 영상통화</h3>
              <p className="text-gray-600 text-center leading-relaxed">
                좋아하는 아티스트와 1:1 영상통화를 즐겨보세요. 
                실시간 번역과 채팅 기능으로 더욱 특별한 소통을 경험하세요.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:scale-105 transform group">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">📸</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">포토북</h3>
              <p className="text-gray-600 text-center leading-relaxed">
                특별한 순간을 포토북으로 영원히 간직하세요. 
                아티스트와의 추억을 아름다운 사진으로 남겨보세요.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 hover:scale-105 transform group">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <span className="text-white text-2xl">🎪</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">이벤트</h3>
              <p className="text-gray-600 text-center leading-relaxed">
                다양한 아티스트 이벤트에 참여해보세요. 
                팬미팅부터 특별한 공연까지, 다양한 경험을 만나보세요.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            지금 바로 시작하세요
          </h2>
          <p className="text-xl text-purple-100 mb-8">
          MUSE:EUM과 함께 특별한 추억을 만들어보세요
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/signup"
                  className="bg-white text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  무료 회원가입
                </Link>
                <Link
                  to="/login"
                  className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all duration-300"
                >
                  로그인
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/events"
                  className="bg-white text-purple-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  이벤트 둘러보기
                </Link>
                {user?.role === 'MANAGER' ? (
                  <Link
                    to="/manager/chat"
                    className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all duration-300"
                  >
                    1:1 채팅
                  </Link>
                ) : (
                  <Link
                    to="/enter"
                    className="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all duration-300"
                  >
                    입장하기
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
