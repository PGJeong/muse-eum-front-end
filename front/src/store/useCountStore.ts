import { create } from 'zustand'
// 예시 파일입니다!!

// 타입을 체크해주고 자동완성을 도와준다.
// type과의 차이는 객체의 구조 정의에 주로 사용된다.
interface CountStore {
  count: number
  increment: () => void // void : 함수의 반환값이 없다.
  decrement: () => void
  reset: () => void
}

const useCountStore = create<CountStore>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
}))

export default useCountStore
