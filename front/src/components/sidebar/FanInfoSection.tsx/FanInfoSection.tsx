import React from 'react'

interface FanInfo {
  name: string
  age?: number
  location?: string
  favoriteMembers?: string[]
  fanSince?: string
  // 추가 팬 정보들
}

interface PreviousConversation {
  date: string
  summary: string[]
}

interface FanInfoSectionProps {
  fanInfo?: FanInfo
  previousConversations?: PreviousConversation[]
}

const FanInfoSection: React.FC<FanInfoSectionProps> = ({
  fanInfo,
  previousConversations = [],
}) => {
  return (
    <div
      style={{
        border: '1px solid #562F54',
        backgroundColor: '#ffffff',
        borderRadius: '6px',
        height: '50%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* 팬 정보 섹션 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(86, 47, 84, 0.15)',
            padding: '12px 16px',
            borderBottom: '1px solid #562F54',
            fontWeight: '600',
            fontSize: '14px',
            color: '#24292f',
            letterSpacing: '0.3px',
          }}
        >
          팬 정보
        </div>

        <div
          style={{
            flex: 1,
            padding: '16px',
            overflowY: 'auto',
            backgroundColor: '#f6f8fa',
          }}
        >
          {fanInfo ? (
            <div style={{ fontSize: '13px', lineHeight: '1.6', color: '#24292f' }}>
              <div style={{ marginBottom: '8px' }}>
                <strong style={{ color: '#562F54' }}>이름:</strong> {fanInfo.name}
              </div>
              {fanInfo.age && (
                <div style={{ marginBottom: '8px' }}>
                  <strong style={{ color: '#562F54' }}>나이:</strong> {fanInfo.age}세
                </div>
              )}
              {fanInfo.location && (
                <div style={{ marginBottom: '8px' }}>
                  <strong style={{ color: '#562F54' }}>지역:</strong> {fanInfo.location}
                </div>
              )}
              {fanInfo.favoriteMembers &&
                fanInfo.favoriteMembers.length > 0 && (
                  <div style={{ marginBottom: '8px' }}>
                    <strong style={{ color: '#562F54' }}>최애:</strong> {fanInfo.favoriteMembers.join(', ')}
                  </div>
                )}
              {fanInfo.fanSince && (
                <div style={{ marginBottom: '8px' }}>
                  <strong style={{ color: '#562F54' }}>팬 시작:</strong> {fanInfo.fanSince}
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                color: '#656d76',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                padding: '8px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                borderRadius: '12px',
                backdropFilter: 'blur(4px)',
              }}
            >
              팬 정보가 없습니다
            </div>
          )}
        </div>
      </div>

      {/* 이전 대화 요약 섹션 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(86, 47, 84, 0.15)',
            padding: '12px 16px',
            borderBottom: '1px solid #562F54',
            borderTop: '1px solid #562F54',
            fontWeight: '600',
            fontSize: '14px',
            color: '#24292f',
            letterSpacing: '0.3px',
          }}
        >
          이전 대화
        </div>

        <div
          style={{
            flex: 1,
            padding: '16px',
            overflowY: 'auto',
            backgroundColor: '#f6f8fa',
          }}
        >
          {previousConversations.length > 0 ? (
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
              {previousConversations.map((conversation, index) => (
                <div key={index}>
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#666',
                      marginBottom: '4px',
                    }}
                  >
                    {conversation.date}
                  </div>
                  <div
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}
                  >
                    {conversation.summary.map((topic, topicIndex) => (
                      <span
                        key={topicIndex}
                        style={{
                          backgroundColor: 'rgba(86, 47, 84, 0.1)',
                          color: '#562F54',
                          padding: '4px 10px',
                          borderRadius: '14px',
                          fontSize: '11px',
                          border: '1px solid rgba(86, 47, 84, 0.2)',
                          fontWeight: '500',
                        }}
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                color: '#656d76',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                padding: '8px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                borderRadius: '12px',
                backdropFilter: 'blur(4px)',
              }}
            >
              첫 팬싸 참여
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FanInfoSection
