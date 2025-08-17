import React from 'react'

const Features: React.FC = () => {
  return (
    <>
      {/* Feature 1 - 영통팬싸 혁신 */}
      <section className="snap-start h-screen flex items-center bg-white/30 backdrop-blur-sm relative overflow-hidden pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 w-full">
            {/* Left side - Text */}
            <div className="flex flex-col justify-center px-4 lg:px-8">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-[#520542]/10 text-[#520542] text-sm font-semibold rounded-full mb-4">
                  기능 01
                </span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#31003C] mb-4 drop-shadow-md leading-tight text-left">
                기기 전달 없는 새로운 팬미팅
              </h2>
              <h3 className="text-xl lg:text-2xl font-semibold text-[#520542] mb-6 drop-shadow-sm text-left">
                영상통화 팬사인회의 혁신
              </h3>
              <p className="text-lg lg:text-xl text-gray-700 leading-relaxed drop-shadow-sm text-left">
                기존의 불편한 기기 전달 방식은 이제 그만!<br />
                MUSE:EUM과 함께 더욱 자연스럽고 편안한 팬미팅을 경험하세요.<br />
                각자의 공간에서 아티스트와 1:1로 소통할 수 있는 새로운 방식을 제공합니다.
              </p>
            </div>

            {/* Right side - Visual */}
            <div className="relative h-[400px] lg:h-[600px] flex items-center justify-center">
              <div className="bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl border-2 border-purple-100 p-8 lg:p-10 h-full flex flex-col items-center justify-center max-w-md">
                <div className="w-20 h-20 lg:w-24 lg:h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mb-6">
                  <span className="text-white text-3xl lg:text-4xl">📱</span>
                </div>
                <h4 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">
                  혁신적인 방식
                </h4>
                <p className="text-gray-700 text-center leading-relaxed text-base lg:text-lg">
                  기기를 직접 넘기며 진행하던 기존 방식에서 벗어나, 각자의 편안한 공간에서 자연스럽게 소통할 수 있습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature 2 - 실시간 사진 촬영 */}
      <section className="snap-start h-screen flex items-center bg-gradient-to-br from-pink-50/60 to-purple-50/60 backdrop-blur-sm relative overflow-hidden pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 w-full">
            {/* Left side - Visual */}
            <div className="relative h-[400px] lg:h-[600px] flex items-center justify-center">
              <div className="bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl border-2 border-pink-100 p-8 lg:p-10 h-full flex flex-col items-center justify-center max-w-md">
                <div className="w-20 h-20 lg:w-24 lg:h-24 bg-gradient-to-r from-pink-500 to-red-500 rounded-3xl flex items-center justify-center mb-6">
                  <span className="text-white text-3xl lg:text-4xl">📸</span>
                </div>
                <h4 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">
                  완벽한 타이밍
                </h4>
                <p className="text-gray-700 text-center leading-relaxed text-base lg:text-lg">
                  아티스트와의 영상통화 중 원하는 순간에 언제든 사진을 촬영하고 저장할 수 있어, 소중한 추억을 놓칠 걱정이 없습니다.
                </p>
              </div>
            </div>

            {/* Right side - Text */}
            <div className="flex flex-col justify-center px-4 lg:px-8">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-[#520542]/10 text-[#520542] text-sm font-semibold rounded-full mb-4">
                  기능 02
                </span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#31003C] mb-4 drop-shadow-md leading-tight text-left">
                순간을 놓치지 않는 촬영
              </h2>
              <h3 className="text-xl lg:text-2xl font-semibold text-[#520542] mb-6 drop-shadow-sm text-left">
                실시간 사진 촬영
              </h3>
              <p className="text-lg lg:text-xl text-gray-700 leading-relaxed drop-shadow-sm text-left">
                영상통화 팬사인회 중 아티스트와의 소중한 순간을 실시간으로 촬영하고 저장하세요.<br />
                완벽한 타이밍을 놓칠 걱정 없이, 언제든 원하는 순간에 아름다운 추억을 남길 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature 3 - 웃음 탐지 네컷 사진 */}
      <section className="snap-start h-screen flex items-center bg-white/30 backdrop-blur-sm relative overflow-hidden pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 w-full">
            {/* Left side - Text */}
            <div className="flex flex-col justify-center px-4 lg:px-8">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-[#520542]/10 text-[#520542] text-sm font-semibold rounded-full mb-4">
                  기능 03
                </span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#31003C] mb-4 drop-shadow-md leading-tight text-left">
                AI가 잡아내는 완벽한 미소
              </h2>
              <h3 className="text-xl lg:text-2xl font-semibold text-[#520542] mb-6 drop-shadow-sm text-left">
                웃음 탐지 네컷 사진
              </h3>
              <p className="text-lg lg:text-xl text-gray-700 leading-relaxed drop-shadow-sm text-left">
                AI 기술이 아티스트의 자연스러운 웃음을 자동으로 감지하여 완벽한 타이밍에 사진을 촬영합니다.<br />
                팬과 아티스트 모두의 가장 행복한 표정을 담은 네컷 사진으로 평생 간직할 추억을 만들어보세요.
              </p>
            </div>

            {/* Right side - Visual */}
            <div className="relative h-[400px] lg:h-[600px] flex items-center justify-center">
              <div className="bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl border-2 border-blue-100 p-8 lg:p-10 h-full flex flex-col items-center justify-center max-w-md">
                <div className="w-20 h-20 lg:w-24 lg:h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl flex items-center justify-center mb-6">
                  <span className="text-white text-3xl lg:text-4xl">🤖</span>
                </div>
                <h4 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">
                  AI 스마트 감지
                </h4>
                <p className="text-gray-700 text-center leading-relaxed text-base lg:text-lg">
                  인공지능이 아티스트의 웃음을 실시간으로 감지하여, 가장 자연스럽고 행복한 순간을 자동으로 포착합니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Features
