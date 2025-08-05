import type { LucideIcon } from 'lucide-react'

// 설정 모달 메뉴 아이템 타입
export interface SettingsMenuItem {
  id: number
  title: string
  icon: LucideIcon // Lucide React 아이콘 타입
  description: string
}

// 설정 단계 타입
export type SettingsStep = 1 | 2 | 3 | 4 | 5

// 설정 모달 상태 타입
export interface SettingsModalState {
  isOpen: boolean
  currentStep: SettingsStep
  isAgreed: boolean
  micOn: boolean
  camOn: boolean
  completedSteps: Set<number>
}

// 설정 모달 액션 타입
export interface SettingsModalActions {
  openModal: () => void
  closeModal: () => void
  setCurrentStep: (step: SettingsStep) => void
  setIsAgreed: (agreed: boolean) => void
  setMicOn: (on: boolean) => void
  setCamOn: (on: boolean) => void
  markStepCompleted: (step: number) => void
  nextStep: () => void
  previousStep: () => void
  resetModal: () => void
}

// 전체 설정 스토어 타입
export interface SettingsStore
  extends SettingsModalState,
    SettingsModalActions {}

// 각 단계별 컴포넌트 Props 타입
export interface StepComponentProps {
  onNext?: () => void
  onPrevious?: () => void
  eventId?: string // 🆕 추가 (선택적으로)
}

// 이용동의 단계 Props
export interface AgreementStepProps extends StepComponentProps {
  isAgreed: boolean
  setIsAgreed: (agreed: boolean) => void
}

// 장비 테스트 단계 Props
export interface DeviceTestStepProps extends StepComponentProps {
  micOn: boolean
  camOn: boolean
  setMicOn: (on: boolean) => void
  setCamOn: (on: boolean) => void
}

// 설정 네비게이션 Props
export interface SettingsNavigationProps {
  menuItems: SettingsMenuItem[]
  currentStep: SettingsStep
  completedSteps: Set<number>
  onStepClick: (step: SettingsStep) => void
}

// 설정 콘텐츠 Props
export interface SettingsContentProps {
  currentStep: SettingsStep
  isAgreed: boolean
  setIsAgreed: (agreed: boolean) => void
  micOn: boolean
  camOn: boolean
  setMicOn: (on: boolean) => void
  setCamOn: (on: boolean) => void
  eventId: string // 🆕 추가
}

// 설정 푸터 Props
export interface SettingsFooterProps {
  currentStep: SettingsStep
  isAgreed: boolean
  onPrevious: () => void
  onNext: () => void
  onComplete: () => void
}
