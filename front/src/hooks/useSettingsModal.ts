import { useSettingsStore } from '../store/useSettingsStore'

export const useSettingsModal = () => {
  const store = useSettingsStore()

  // 설정 모달 완료 여부 확인
  const isSettingsCompleted = () => {
    return store.completedSteps.has(5) && store.isAgreed
  }

  // 특정 단계 완료 여부 확인
  const isStepCompleted = (step: number) => {
    return store.completedSteps.has(step)
  }

  // 모든 필수 단계 완료 여부 확인
  const canProceedToNextStep = () => {
    if (store.currentStep === 2) {
      return store.isAgreed
    }
    return true
  }

  // 설정 진행률 계산
  const getProgress = () => {
    const completedCount = store.completedSteps.size
    return Math.round((completedCount / 5) * 100)
  }

  // 설정 모달 강제 재시작
  const restartSettings = () => {
    store.resetModal()
  }

  return {
    ...store,
    isSettingsCompleted,
    isStepCompleted,
    canProceedToNextStep,
    getProgress,
    restartSettings,
  }
}
