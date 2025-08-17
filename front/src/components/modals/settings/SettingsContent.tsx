import React from 'react'
import type { SettingsContentProps } from '../../../types/settings.types'
import {
  NoticeStep,
  AgreementStep,
  VerificationStep,
  ServiceConfigStep,
} from './steps'

const SettingsContent: React.FC<SettingsContentProps> = ({
  currentStep,
  isAgreed,
  setIsAgreed,
}) => {
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <NoticeStep />

      case 2:
        return <AgreementStep isAgreed={isAgreed} setIsAgreed={setIsAgreed} />

      case 3:
        return <VerificationStep />

      case 4:
        return <ServiceConfigStep />

      default:
        return <NoticeStep />
    }
  }

  return <div className="flex-1 p-8 overflow-y-auto">{renderStepContent()}</div>
}

export default SettingsContent
