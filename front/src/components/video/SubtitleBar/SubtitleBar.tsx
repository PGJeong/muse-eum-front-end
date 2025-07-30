import React from 'react'

interface SubtitleBarProps {
  translationOn: boolean
}

const SubtitleBar: React.FC<SubtitleBarProps> = ({ translationOn }) => {
  return (
    <div
      style={{
        backgroundColor: '#666',
        color: 'white',
        padding: '8px',
        textAlign: 'center',
        fontSize: '14px',
        fontWeight: 'bold',
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        // translationOn에 따라 표시/숨김
        opacity: translationOn ? 1 : 0.3,
        // 또는 display: translationOn ? 'flex' : 'none',
      }}
    >
      {translationOn ? '실시간 번역 자막' : '번역 자막 꺼짐'}
    </div>
  )
}

export default SubtitleBar
