// store/useSSEStore.ts - SSE 연결 상태 중앙 관리
import { create } from 'zustand'
import { sseManager } from '@/utils/sseManager'
import type { ConnectionStatus } from '@/types/common'

interface SSEStore {
  connectionState: ConnectionStatus
  currentEventId: number | null
  isInitialized: boolean
  
  // SSE 연결 관리
  connect: (eventId: number) => Promise<void>
  disconnect: () => void
  initialize: () => void
  
  // 상태 조회
  isConnected: () => boolean
  getConnectionState: () => ConnectionStatus
}

const useSSEStore = create<SSEStore>((set, get) => ({
  connectionState: 'disconnected',
  currentEventId: null,
  isInitialized: false,
  
  // SSE 연결 (멱등성 보장)
  connect: async (eventId: number) => {
    const state = get()
    
    // 이미 같은 eventId로 연결되어 있으면 skip
    if (state.connectionState === 'connected' && state.currentEventId === eventId) {
      console.log(`[SSEStore] Already connected to event ${eventId}`)
      return
    }
    
    // 연결 중이면 skip
    if (state.connectionState === 'connecting') {
      console.log('[SSEStore] Connection already in progress')
      return
    }
    
    // 다른 eventId로 연결되어 있으면 먼저 disconnect
    if (state.currentEventId !== null && state.currentEventId !== eventId) {
      console.log(`[SSEStore] Switching from event ${state.currentEventId} to ${eventId}`)
      get().disconnect()
    }
    
    try {
      console.log(`[SSEStore] Connecting to event ${eventId}`)
      set({ connectionState: 'connecting', currentEventId: eventId })
      
      await sseManager.connect(eventId)
      
      // CALL_END 이벤트 리스너 등록
      sseManager.addEventListener('CALL_END', () => {
        console.log('[SSEStore] CALL_END received, disconnecting SSE')
        get().disconnect()
      })
      
      set({ connectionState: 'connected' })
      console.log(`[SSEStore] Successfully connected to event ${eventId}`)
    } catch (error) {
      console.error('[SSEStore] Connection failed:', error)
      set({ connectionState: 'error', currentEventId: null })
      throw error
    }
  },
  
  // SSE 연결 해제
  disconnect: () => {
    const state = get()
    
    if (state.connectionState === 'disconnected') {
      console.log('[SSEStore] Already disconnected')
      return
    }
    
    console.log('[SSEStore] Disconnecting SSE')
    sseManager.disconnect()
    set({ 
      connectionState: 'disconnected', 
      currentEventId: null 
    })
  },
  
  // 초기화 (앱 시작 시 한 번만)
  initialize: () => {
    if (get().isInitialized) {
      console.log('[SSEStore] Already initialized')
      return
    }
    
    console.log('[SSEStore] Initializing...')
    
    // 브라우저 종료 시 SSE 연결 해제
    window.addEventListener('beforeunload', () => {
      console.log('[SSEStore] Browser closing, disconnecting SSE')
      get().disconnect()
    })
    
    // 페이지 숨김 시 (모바일 브라우저 백그라운드 전환 등)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        console.log('[SSEStore] Page hidden, but keeping SSE connection')
        // 연결은 유지하되, 필요시 여기서 처리 가능
      } else {
        console.log('[SSEStore] Page visible again')
        // 필요시 재연결 로직 추가 가능
      }
    })
    
    set({ isInitialized: true })
    console.log('[SSEStore] Initialization complete')
  },
  
  // 연결 상태 확인
  isConnected: () => {
    return get().connectionState === 'connected'
  },
  
  getConnectionState: () => {
    return get().connectionState
  }
}))

export default useSSEStore