import { create } from 'zustand'
import type { SettingsStore, SettingsStep } from '../types/settings.types'

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // 초기 상태
  isOpen: true, // 처음에 모달이 열린 상태
  currentStep: 1,
  isAgreed: false,
  micOn: false,
  camOn: false,
  completedSteps: new Set<number>(),

  // 모달 제어 액션
  openModal: () => set({ isOpen: true }),
  closeModal: () => set({ isOpen: false }),

  // 단계 제어 액션
  setCurrentStep: (step: SettingsStep) => {
    const { completedSteps } = get()
    set({
      currentStep: step,
      completedSteps: new Set([...completedSteps, step]),
    })
  },

  // 동의 상태 제어
  setIsAgreed: (agreed: boolean) => set({ isAgreed: agreed }),

  // 장비 상태 제어
  setMicOn: (on: boolean) => set({ micOn: on }),
  setCamOn: (on: boolean) => set({ camOn: on }),

  // 완료된 단계 마킹
  markStepCompleted: (step: number) => {
    const { completedSteps } = get()
    set({ completedSteps: new Set([...completedSteps, step]) })
  },

  // 다음 단계로 이동
  nextStep: () => {
    const { currentStep, isAgreed, completedSteps } = get()

    // 2단계(이용 동의)에서 체크하지 않으면 진행 불가
    if (currentStep === 2 && !isAgreed) {
      alert('필수 동의 항목에 체크해주세요.')
      return
    }

    if (currentStep < 4) {
      const nextStep = (currentStep + 1) as SettingsStep
      set({
        currentStep: nextStep,
        completedSteps: new Set([...completedSteps, currentStep]),
      })
    } else {
      // 4단계 완료 시 모달 닫기
      set({
        isOpen: false,
        completedSteps: new Set([...completedSteps, currentStep]),
      })
    }
  },

  // 이전 단계로 이동
  previousStep: () => {
    const { currentStep } = get()
    if (currentStep > 1) {
      set({ currentStep: (currentStep - 1) as SettingsStep })
    } else {
      // 첫 번째 단계에서 이전 버튼 클릭 시 모달 닫기
      set({ isOpen: false })
    }
  },

  // 모달 상태 리셋
  resetModal: () =>
    set({
      isOpen: true,
      currentStep: 1,
      isAgreed: false,
      micOn: false,
      camOn: false,
      completedSteps: new Set<number>(),
    }),
}))
