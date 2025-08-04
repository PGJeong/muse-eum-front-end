// 튜토리얼 단계 타입
export type TutorialStep = 1 | 2 | 3 | 4 | 5

// 튜토리얼 콘텐츠 타입
export interface TutorialContent {
  title: string
  content: string
}

// 튜토리얼 모달 상태 타입
export interface TutorialModalState {
  isOpen: boolean
  currentStep: TutorialStep
}

// 튜토리얼 모달 액션 타입
export interface TutorialModalActions {
  openTutorial: () => void
  closeTutorial: () => void
  setCurrentStep: (step: TutorialStep) => void
  nextStep: () => void
  previousStep: () => void
  resetTutorial: () => void
}

// 전체 튜토리얼 스토어 타입
export interface TutorialStore
  extends TutorialModalState,
    TutorialModalActions {}

// 튜토리얼 모달 Props 타입
export interface TutorialModalProps {
  isOpen: boolean
  currentStep: TutorialStep
  contents: TutorialContent[]
  onPrevious: () => void
  onNext: () => void
  onClose: () => void
}
