import React, { useState } from 'react'

interface ReportModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (reason: string, details: string) => void
}

const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]) // 수정: 배열로 변경 (중복 선택 지원)
  const [details, setDetails] = useState<string>('')

  const reasons = [
    { id: 'abuse', label: '욕설 / 비하 발언', color: '#f44336' },
    { id: 'obscene', label: '음란성', color: '#f44336' }, // 수정: #9e9e9e → #f44336
    { id: 'privacy', label: '개인 사생활 침해', color: '#f44336' }, // 수정: #9e9e9e → #f44336
    { id: 'sensitive', label: '민감한 주제에 대한 언급', color: '#f44336' }, // 수정: #9e9e9e → #f44336
  ]

  const handleReasonSelect = (reasonId: string) => {
    // 수정: 중복 선택 및 선택 해제 로직
    setSelectedReasons((prev) => {
      if (prev.includes(reasonId)) {
        // 이미 선택된 경우 -> 선택 해제
        return prev.filter((id) => id !== reasonId)
      } else {
        // 선택되지 않은 경우 -> 추가 선택
        return [...prev, reasonId]
      }
    })
  }

  const handleSubmit = () => {
    if (selectedReasons.length === 0) {
      // 수정: 배열 길이 체크
      alert('신고 사유를 선택해주세요.')
      return
    }

    onSubmit(selectedReasons.join(', '), details) // 수정: 배열을 문자열로 변환

    // 폼 초기화
    setSelectedReasons([]) // 수정: 빈 배열로 초기화
    setDetails('')
  }

  const handleCancel = () => {
    // 폼 초기화
    setSelectedReasons([]) // 수정: 빈 배열로 초기화
    setDetails('')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)', // dim 처리
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={handleCancel} // 배경 클릭 시 모달 닫기
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          border: '2px solid #ddd', // 추가: 모달 테두리
          padding: '24px',
          width: '480px', // 수정: 400px → 480px (폭 확장)
          maxWidth: '90vw',
          maxHeight: '80vh',
          overflowY: 'auto',
          position: 'relative',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        }}
        onClick={(e) => e.stopPropagation()} // 모달 내부 클릭 시 이벤트 버블링 방지
      >
        {/* 닫기 버튼 */}
        <button
          onClick={handleCancel}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
            color: '#666',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ×
        </button>

        {/* 제목 */}
        <h2
          style={{
            margin: '0 0 24px 0',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#333',
          }}
        >
          신고 사유를 선택해 주세요
        </h2>

        {/* 신고 사유 버튼들 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '24px',
          }}
        >
          {reasons.map((reason) => (
            <button
              key={reason.id}
              onClick={() => handleReasonSelect(reason.id)}
              style={{
                padding: '12px 16px',
                border: selectedReasons.includes(reason.id)
                  ? '2px solid #f44336'
                  : '2px solid #ddd', // 수정: 배열 포함 여부 체크
                borderRadius: '24px',
                backgroundColor: selectedReasons.includes(reason.id)
                  ? reason.color
                  : 'white', // 수정: 배열 포함 여부 체크
                color: selectedReasons.includes(reason.id) ? 'white' : '#333', // 수정: 배열 포함 여부 체크
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: selectedReasons.includes(reason.id)
                  ? 'bold'
                  : 'normal', // 수정: 배열 포함 여부 체크
                transition: 'all 0.2s ease',
                textAlign: 'center',
              }}
            >
              {reason.label}
            </button>
          ))}
        </div>

        {/* 기타 입력 영역 */}
        <div style={{ marginBottom: '24px' }}>
          <label
            style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: 'bold',
              color: '#333',
            }}
          >
            기타
          </label>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="텍스트 입력"
            style={{
              width: '100%',
              height: '80px',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* 확인 메시지 */}
        <p
          style={{
            textAlign: 'center',
            fontSize: '14px',
            color: '#666',
            marginBottom: '24px',
            lineHeight: '1.4',
          }}
        >
          정말 이 행위를 신고하시겠습니까?
        </p>

        {/* 버튼 영역 */}
        <div
          style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
          }}
        >
          <button
            onClick={handleCancel}
            style={{
              padding: '12px 24px',
              border: '2px solid #ddd',
              borderRadius: '24px',
              backgroundColor: 'white',
              color: '#666',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
              minWidth: '80px',
            }}
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            style={{
              padding: '12px 24px',
              border: '2px solid #f44336',
              borderRadius: '24px',
              backgroundColor: '#f44336',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
              minWidth: '80px',
            }}
          >
            신고하기
          </button>
        </div>
      </div>
    </div>
  )
}

export default ReportModal
