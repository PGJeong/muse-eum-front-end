import { create } from 'zustand'

interface VideoRoomState {
  // 기본 상태
  micOn: boolean
  camOn: boolean
  translationOn: boolean
  sidebarOpen: boolean
  photoModeOpen: boolean
  reportModalOpen: boolean // 추가: 신고 모달 상태
  currentPhotoIndex: number

  // 카메라 스트림
  stream: MediaStream | null

  // Actions
  setMicOn: (value: boolean) => void
  setCamOn: (value: boolean) => void
  setTranslationOn: (value: boolean) => void
  setSidebarOpen: (value: boolean) => void
  setPhotoModeOpen: (value: boolean) => void
  setReportModalOpen: (value: boolean) => void // 추가: 신고 모달 setter
  setCurrentPhotoIndex: (value: number) => void
  setStream: (stream: MediaStream | null) => void

  // 복합 액션
  toggleCamera: () => Promise<void>
  resetPhotoMode: () => void
}

export const useArtistVideoRoomStore = create<VideoRoomState>((set, get) => ({
  // 초기 상태
  micOn: false,
  camOn: false,
  translationOn: true,
  sidebarOpen: true,
  photoModeOpen: false,
  reportModalOpen: false, // 추가: 신고 모달 초기값
  currentPhotoIndex: 1, // 1로 변경 (PhotoModeModal 표시용)
  stream: null,

  // 기본 setter들
  setMicOn: (value) => set({ micOn: value }),
  setCamOn: (value) => set({ camOn: value }),
  setTranslationOn: (value) => set({ translationOn: value }),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  setPhotoModeOpen: (value) => set({ photoModeOpen: value }),
  setReportModalOpen: (value) => set({ reportModalOpen: value }), // 추가: 신고 모달 setter 구현
  setCurrentPhotoIndex: (value) => set({ currentPhotoIndex: value }),
  setStream: (stream) => set({ stream }),

  // 카메라 토글 로직
  toggleCamera: async () => {
    const { camOn, stream, setCamOn, setStream } = get()

    if (camOn && stream) {
      // 카메라 끄기
      console.log('카메라 끄기: 스트림 정지')
      stream.getTracks().forEach((track) => {
        track.stop()
        console.log('트랙 정지됨:', track.kind)
      })
      setStream(null)
      setCamOn(false)
    } else {
      // 카메라 켜기
      console.log('카메라 켜기 시도')
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user',
          },
          audio: false,
        })

        console.log('미디어 스트림 획득:', mediaStream)
        console.log('비디오 트랙 수:', mediaStream.getVideoTracks().length)

        setStream(mediaStream)
        setCamOn(true)

        console.log('카메라 상태 업데이트 완료')
      } catch (error) {
        console.error('카메라 접근 오류:', error)
        alert('카메라에 접근할 수 없습니다. 브라우저 설정을 확인해주세요.')
        setCamOn(false)
        setStream(null)
      }
    }
  },

  // 포토 모드 리셋
  resetPhotoMode: () =>
    set({
      photoModeOpen: false,
      currentPhotoIndex: 1, // 1로 리셋 (PhotoModeModal 표시용)
    }),
}))
