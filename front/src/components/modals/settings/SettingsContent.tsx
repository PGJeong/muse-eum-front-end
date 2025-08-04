import React from 'react'
import type { SettingsContentProps } from '../../../types/settings.types'
import {
  NoticeStep,
  AgreementStep,
  VerificationStep,
  DeviceTestStep,
  ServiceConfigStep,
} from './steps'

const SettingsContent: React.FC<SettingsContentProps> = ({
  currentStep,
  isAgreed,
  setIsAgreed,
  micOn,
  camOn,
  setMicOn,
  setCamOn,
  eventId, // 🆕 eventId prop 받기
}) => {
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <NoticeStep eventId={eventId} /> // 🆕 eventId 전달

      case 2:
        return <AgreementStep isAgreed={isAgreed} setIsAgreed={setIsAgreed} />

      case 3:
        return <VerificationStep />

      case 4:
        return (
          <DeviceTestStep
            micOn={micOn}
            camOn={camOn}
            setMicOn={setMicOn}
            setCamOn={setCamOn}
          />
        )

      case 5:
        return <ServiceConfigStep />

      default:
        return <NoticeStep eventId={eventId} /> // 🆕 기본값에도 eventId 전달
    }
  }

  return <div className="flex-1 p-8 overflow-y-auto">{renderStepContent()}</div>
}

export default SettingsContent
