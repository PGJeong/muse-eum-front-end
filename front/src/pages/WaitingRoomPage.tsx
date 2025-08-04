import React, { useState } from 'react'
import Header from '../components/common/Header'
import VideoSection from '../components/video/VideoSection'
import Sidebar from '../components/sidebar/Sidebar'
import ControlBar from '../components/common/ControlBar'
import PhotoModeModal from '../components/modals/PhotoModeModal'
import { useWaitingRoomStore } from '../store/useWaitingRoomStore'

const WaitingRoomPage: React.FC = () => {
  const {
    micOn,
    camOn,
    translationOn,
    sidebarOpen,
    photoModeOpen,
    stream,
    currentPhotoIndex,
    setMicOn,
    // setCamOn,
    setTranslationOn,
    setSidebarOpen,
    setPhotoModeOpen,
    setCurrentPhotoIndex,
    resetPhotoMode,
    toggleCamera,
  } = useWaitingRoomStore()

  // 설정 모달 상태 - 처음부터 열린 상태로 초기화
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(true)
  const [currentStep, setCurrentStep] = useState(1)
  const [isAgreed, setIsAgreed] = useState(false)

  // 튜토리얼 상태
  const [isTutorialOpen, setIsTutorialOpen] = useState(false)
  const [tutorialStep, setTutorialStep] = useState(1)

  const menuItems = [
    { id: 1, title: '공지사항' },
    { id: 2, title: '이용 동의' },
    { id: 3, title: '본인인증' },
    { id: 4, title: 'MIC/CAM 체크' },
    { id: 5, title: '서비스 설정' },
  ]

  const tutorialContents = [
    {
      title: '실시간 번역 차단 on/off',
      content:
        '화면 하단의 차단 버튼을 눌러 실시간 번역 차단을 켜거나 끌 수 있습니다. 차단이 켜져 있으면 영상의 음성이 실시간으로 번역되어 화면에 표시됩니다.',
    },
    {
      title: '모드 전환',
      content:
        '화면 상단에서 두 가지 모드로 전환할 수 있습니다. "실시간 인식내용 활영 모드"와 "영통끝낸 모드" 중에서 원하는 모드를 선택하여 다양한 방식으로 콘텐츠를 즐겨보세요.',
    },
    {
      title: '채팅',
      content:
        '우측 패널의 채팅 기능을 통해 다른 시청자들과 실시간으로 소통할 수 있습니다. 질문이나 의견을 자유롭게 나누어 보세요.',
    },
    {
      title: '대본',
      content:
        '대본 탭에서 전체 영상의 스크립트를 확인할 수 있습니다. 특정 부분으로 바로 이동하거나 내용을 검색할 수 있습니다.',
    },
    {
      title: '남은 시간 안내',
      content:
        '하단 프로그레스 바에서 현재 재생 위치와 남은 시간을 확인할 수 있습니다. 마우스를 올려놓으면 더 자세한 정보를 볼 수 있습니다.',
    },
  ]

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    } else {
      setIsSettingsModalOpen(false)
    }
  }

  const handleNext = () => {
    // 2단계(이용 동의)에서 체크하지 않으면 진행 불가
    if (currentStep === 2 && !isAgreed) {
      alert('필수 동의 항목에 체크해주세요.')
      return
    }

    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    } else {
      // 설정 모달 완료 시 튜토리얼 자동 시작
      setIsSettingsModalOpen(false)
      setIsTutorialOpen(true)
    }
  }

  const handleTutorialPrevious = () => {
    if (tutorialStep > 1) {
      setTutorialStep(tutorialStep - 1)
    }
  }

  const handleTutorialNext = () => {
    if (tutorialStep < 5) {
      setTutorialStep(tutorialStep + 1)
    } else {
      setIsTutorialOpen(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1: // 공지사항
        return (
          <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#333' }}>
            <p style={{ margin: '0 0 10px 0' }}>
              • 본 서비스로 구현된 영상은 고화질 촬영을 위합니다.
            </p>
            <p style={{ margin: '0 0 10px 0' }}>
              • 본 팬사인회는 영상 통화 (카카오톡 페이스톡)로 진행되는 온라인
              팬사인회로 당첨자 분들은 반드시 영상 통화가 가능한 핸드폰을 미리
              준비해 주시기 바랍니다.
            </p>
            <p style={{ margin: '0 0 10px 0' }}>
              • 당첨자에 한하여 팬사인회 진행 영상 통화 및 사진이 필요한 개인
              정보 (성함 / 핸드폰 연락처 및 카카오 ID)를 수집할 예정입니다.
            </p>
            <p style={{ margin: '0 0 10px 0' }}>
              • 영상 통화는 정보를 제공해주신 핸드폰 연락처 및 카카오 ID로만
              진행 가능하며, 영상 통화 시간은 당첨자 본들에게 모두 동일하게
              적용됩니다.
            </p>
            <p style={{ margin: '0 0 10px 0' }}>
              • 영상 통화 팬사인회 진행 시간은 오후 8시 부터 진행 예정이며 2번
              이상 전화를 받지 않는 경우, 진행이 불가하오니 팬사인회 시간을
              확인하시고 통화가 가능한 분들에 한해 응모해 주시기 바랍니다.
            </p>
            <p style={{ margin: '0 0 10px 0' }}>
              • 당첨자 개인 정보는 해당 팬사인회 일벌 수령 이후 자동 폐기됩니다.
            </p>
          </div>
        )

      case 2: // 이용 동의
        return (
          <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#333' }}>
            <div
              style={{
                border: '1px solid #ddd',
                padding: '15px',
                marginBottom: '15px',
                backgroundColor: '#f9f9f9',
              }}
            >
              <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>
                개인 정보 수집, 위탁, 이용 안내 및 제공에 관한 동의
              </p>
            </div>

            <div
              style={{
                border: '1px solid #ddd',
                padding: '15px',
                marginBottom: '15px',
              }}
            >
              <p style={{ margin: '0 0 10px 0' }}>
                개인 정보를 제공받는 자 : 카카오 엔터테인먼트, 아라온어스
                엔터테인먼트, 슈퍼트리
              </p>
              <p style={{ margin: '0 0 10px 0' }}>
                이용 목적 : 이벤트 행사 운영 및 관리
              </p>
              <p style={{ margin: '0 0 10px 0' }}>
                수집 항목 : 이름, 연락처, 생년월일 카카오톡 ID
              </p>
              <p style={{ margin: '0 0 10px 0' }}>
                활용 기간 : 이벤트 종료 및 이용목적 달성 시까지
              </p>

              <div
                style={{
                  marginTop: '15px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <input
                  type="checkbox"
                  id="agree-checkbox"
                  checked={isAgreed}
                  onChange={(e) => setIsAgreed(e.target.checked)}
                  style={{ marginRight: '8px', width: '16px', height: '16px' }}
                />
                <label
                  htmlFor="agree-checkbox"
                  style={{ fontSize: '14px', cursor: 'pointer' }}
                >
                  ✓ (필수) 동의합니다.
                </label>
              </div>
            </div>
          </div>
        )

      case 3: // 본인인증
        return (
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.6',
              color: '#333',
              textAlign: 'center',
              padding: '50px 0',
            }}
          >
            <p style={{ margin: '0', fontSize: '16px' }}>
              본인인증 단계입니다.
            </p>
          </div>
        )

      case 4: // MIC/CAM 체크
        return (
          <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#333' }}>
            <div
              style={{
                border: '1px solid #ddd',
                padding: '15px',
                marginBottom: '15px',
                backgroundColor: '#f9f9f9',
              }}
            >
              <p style={{ margin: '0 0 10px 0', fontWeight: '600' }}>
                MIC/CAM 체크
              </p>
            </div>

            {/* Fan CAM 영역 */}
            <div
              style={{
                backgroundColor: '#6c757d',
                height: '250px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '16px',
                marginBottom: '15px',
                border: '1px solid #ddd',
              }}
            >
              Fan CAM
            </div>

            {/* 진행 바 */}
            <div style={{ marginBottom: '20px' }}>
              <div
                style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#e9ecef',
                  borderRadius: '4px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: '60%',
                    height: '100%',
                    backgroundColor: '#007bff',
                    transition: 'width 0.3s ease',
                  }}
                ></div>
              </div>
            </div>

            {/* 컨트롤 버튼들 */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '15px',
                marginTop: '20px',
              }}
            >
              <button
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                MIC
                <br />
                OFF
              </button>
              <button
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                CAM
                <br />
                OFF
              </button>
              <button
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                실시간
                <br />
                화면 차단
                <br />
                ON/OFF
              </button>
              <button
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                실시간
                <br />
                메시지를
                <br />
                차단 모드
              </button>
            </div>
          </div>
        )

      case 5: // 서비스 설정
        return (
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.6',
              color: '#333',
              textAlign: 'center',
              padding: '50px 0',
            }}
          >
            <p style={{ margin: '0', fontSize: '16px' }}>
              서비스 설정 단계입니다.
            </p>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#f5f5f5',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      <Header
        rightTopElement={
          <>
            <div
              style={{
                border: '1px solid #666',
                padding: '4px 10px',
                backgroundColor: '#e9e9e9',
                marginBottom: '3px',
                fontSize: '12px',
                whiteSpace: 'nowrap',
              }}
            >
              입장번호 / 전체인원
            </div>
            <div
              style={{
                border: '1px solid #666',
                padding: '4px 10px',
                backgroundColor: '#e9e9e9',
                marginBottom: '3px',
                fontSize: '12px',
                whiteSpace: 'nowrap',
              }}
            >
              남은 대기인원 &nbsp;&nbsp; N
            </div>
          </>
        }
      />

      {/* 메인 컨텐츠 영역 - 수평 배치 */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          gap: '10px',
          padding: '10px',
          opacity: isSettingsModalOpen || isTutorialOpen ? 0.3 : 1,
          pointerEvents:
            isSettingsModalOpen || isTutorialOpen ? 'none' : 'auto',
          transition: 'opacity 0.3s ease',
        }}
      >
        <VideoSection
          camOn={camOn}
          stream={stream}
          translationOn={translationOn}
        />
        {sidebarOpen && <Sidebar />}
      </div>

      <div
        style={{
          opacity: isSettingsModalOpen || isTutorialOpen ? 0.3 : 1,
          pointerEvents:
            isSettingsModalOpen || isTutorialOpen ? 'none' : 'auto',
          transition: 'opacity 0.3s ease',
        }}
      >
        <ControlBar
          micOn={micOn}
          camOn={camOn}
          translationOn={translationOn}
          sidebarOpen={sidebarOpen}
          setMicOn={setMicOn}
          // setCamOn={setCamOn}
          setTranslationOn={setTranslationOn}
          setSidebarOpen={setSidebarOpen}
          setPhotoModeOpen={setPhotoModeOpen}
          toggleCamera={toggleCamera}
        />
      </div>

      {/* PhotoModeModal을 Props 방식으로 수정 */}
      {photoModeOpen && (
        <PhotoModeModal
          camOn={camOn}
          stream={stream}
          currentPhotoIndex={currentPhotoIndex}
          setCurrentPhotoIndex={setCurrentPhotoIndex}
          resetPhotoMode={resetPhotoMode}
        />
      )}

      {/* 설정 모달 */}
      {isSettingsModalOpen && (
        <>
          {/* 모달 오버레이 */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 999,
            }}
          />

          {/* 설정 모달 */}
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: 'white',
              borderRadius: '8px',
              zIndex: 1000,
              width: '80%',
              maxWidth: '900px',
              height: '70%',
              maxHeight: '700px',
              display: 'flex',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            }}
          >
            {/* 모달 왼쪽 메뉴 */}
            <div
              style={{
                width: '250px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px 0 0 8px',
                padding: '0',
                borderRight: '1px solid #e9ecef',
              }}
            >
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '15px 20px',
                    cursor: 'pointer',
                    backgroundColor:
                      currentStep >= item.id ? '#007bff' : '#e9ecef',
                    color: currentStep >= item.id ? 'white' : '#666',
                    borderBottom: '1px solid #e9ecef',
                    fontSize: '14px',
                    fontWeight: currentStep === item.id ? '600' : '400',
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'all 0.2s ease',
                    border:
                      currentStep >= item.id
                        ? '2px solid #0056b3'
                        : '2px solid transparent',
                  }}
                  onClick={() => setCurrentStep(item.id)}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor:
                        currentStep >= item.id ? 'white' : '#ccc',
                      color: currentStep >= item.id ? '#007bff' : '#666',
                      fontSize: '12px',
                      fontWeight: '600',
                      marginRight: '10px',
                    }}
                  >
                    {item.id}
                  </span>
                  {item.title}
                </div>
              ))}
            </div>

            {/* 모달 오른쪽 컨텐츠 */}
            <div
              style={{
                flex: 1,
                padding: '30px',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              <div
                style={{
                  flex: 1,
                  overflow: 'auto',
                }}
              >
                {renderStepContent()}
              </div>

              {/* 모달 하단 버튼 */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  marginTop: '20px',
                  paddingTop: '20px',
                  borderTop: '1px solid #e9ecef',
                }}
              >
                <button
                  style={{
                    padding: '10px 20px',
                    border: '1px solid #ddd',
                    backgroundColor: '#f8f9fa',
                    color: '#333',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'all 0.2s ease',
                  }}
                  onClick={handlePrevious}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#e9ecef'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#f8f9fa'
                  }}
                >
                  이전
                </button>
                <button
                  style={{
                    padding: '10px 20px',
                    border: 'none',
                    backgroundColor:
                      currentStep === 2 && !isAgreed ? '#ccc' : '#007bff',
                    color: 'white',
                    borderRadius: '4px',
                    cursor:
                      currentStep === 2 && !isAgreed
                        ? 'not-allowed'
                        : 'pointer',
                    fontSize: '14px',
                    transition: 'all 0.2s ease',
                    opacity: currentStep === 2 && !isAgreed ? 0.6 : 1,
                  }}
                  onClick={handleNext}
                  disabled={currentStep === 2 && !isAgreed}
                  onMouseEnter={(e) => {
                    if (!(currentStep === 2 && !isAgreed)) {
                      e.currentTarget.style.backgroundColor = '#0056b3'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!(currentStep === 2 && !isAgreed)) {
                      e.currentTarget.style.backgroundColor = '#007bff'
                    }
                  }}
                >
                  {currentStep === 5 ? '완료' : '다음'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 튜토리얼 모달 */}
      {isTutorialOpen && (
        <>
          {/* 튜토리얼 오버레이 */}
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              zIndex: 1001,
            }}
          />

          {/* 튜토리얼 컨텐츠 */}
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: '#4a5568',
              borderRadius: '12px',
              zIndex: 1002,
              width: '400px',
              maxWidth: '90vw',
              padding: '30px',
              color: 'white',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
            }}
          >
            {/* 튜토리얼 제목 */}
            <h3
              style={{
                margin: '0 0 20px 0',
                fontSize: '18px',
                fontWeight: '600',
                color: 'white',
              }}
            >
              {tutorialContents[tutorialStep - 1].title}
            </h3>

            {/* 튜토리얼 내용 */}
            <p
              style={{
                margin: '0 0 30px 0',
                fontSize: '14px',
                lineHeight: '1.6',
                color: '#e2e8f0',
              }}
            >
              {tutorialContents[tutorialStep - 1].content}
            </p>

            {/* 진행 상태 표시 */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '20px',
              }}
            >
              {[1, 2, 3, 4, 5].map((step) => (
                <div
                  key={step}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor:
                      step === tutorialStep
                        ? 'white'
                        : 'rgba(255, 255, 255, 0.3)',
                    transition: 'all 0.2s ease',
                  }}
                />
              ))}
            </div>

            {/* 튜토리얼 버튼 */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <button
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '6px',
                  cursor: tutorialStep === 1 ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  opacity: tutorialStep === 1 ? 0.5 : 1,
                  transition: 'all 0.2s ease',
                }}
                onClick={handleTutorialPrevious}
                disabled={tutorialStep === 1}
                onMouseEnter={(e) => {
                  if (tutorialStep !== 1) {
                    e.currentTarget.style.backgroundColor =
                      'rgba(255, 255, 255, 0.2)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (tutorialStep !== 1) {
                    e.currentTarget.style.backgroundColor =
                      'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                이전
              </button>
              <button
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'white',
                  color: '#4a5568',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                }}
                onClick={handleTutorialNext}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f7fafc'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white'
                }}
              >
                {tutorialStep === 5 ? '완료' : '다음'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default WaitingRoomPage
