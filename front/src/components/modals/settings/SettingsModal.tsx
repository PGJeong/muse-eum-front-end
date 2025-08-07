import React from 'react'
import { Bell, FileText, Shield, Video, Settings } from 'lucide-react'
import { useSettingsStore } from '../../../store/useSettingsStore'
import SettingsNavigation from './SettingsNavigation'
import SettingsContent from './SettingsContent'
import SettingsFooter from './SettingsFooter'
import type { SettingsMenuItem } from '../../../types/settings.types'

interface SettingsModalProps {
  eventId: string // 🆕 eventId prop 추가
  onComplete?: () => void
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  eventId, // 🆕 eventId 받기
  onComplete,
}) => {
  const {
    isOpen,
    currentStep,
    isAgreed,
    micOn,
    camOn,
    completedSteps,
    setCurrentStep,
    setIsAgreed,
    setMicOn,
    setCamOn,
    nextStep,
    previousStep,
    closeModal,
  } = useSettingsStore()

  const menuItems: SettingsMenuItem[] = [
    { id: 1, title: '공지사항', icon: Bell, description: '서비스 이용 안내' },
    {
      id: 2,
      title: '이용 동의',
      icon: FileText,
      description: '개인정보 처리 방침',
    },
    { id: 3, title: '본인인증', icon: Shield, description: '신원 확인' },
    { id: 4, title: 'MIC/CAM 체크', icon: Video, description: '장비 테스트' },
    { id: 5, title: '서비스 설명', icon: Settings, description: '특화 기능' },
  ]

  const handleComplete = () => {
    closeModal()
    onComplete?.()
  }

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[80vh] flex overflow-hidden">
        <SettingsNavigation
          menuItems={menuItems}
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={setCurrentStep}
        />

        <div className="flex-1 flex flex-col">
          <SettingsContent
            currentStep={currentStep}
            isAgreed={isAgreed}
            setIsAgreed={setIsAgreed}
            micOn={micOn}
            camOn={camOn}
            setMicOn={setMicOn}
            setCamOn={setCamOn}
            eventId={eventId} // 🆕 eventId를 SettingsContent로 전달
          />

          <SettingsFooter
            currentStep={currentStep}
            isAgreed={isAgreed}
            onPrevious={previousStep}
            onNext={nextStep}
            onComplete={handleComplete}
          />
        </div>
      </div>
    </div>
  )
}

export default SettingsModal
