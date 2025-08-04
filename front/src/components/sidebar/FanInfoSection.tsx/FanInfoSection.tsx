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
        border: '2px solid #999',
        backgroundColor: 'white',
        height: '50%',
        display: 'flex',
        flexDirection: 'column',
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
            backgroundColor: '#e9e9e9',
            padding: '8px 12px',
            borderBottom: '1px solid #999',
            fontWeight: 'bold',
            fontSize: '16px',
            textAlign: 'center',
          }}
        >
          Fan 정보
        </div>

        <div
          style={{
            flex: 1,
            padding: '12px',
            overflowY: 'auto',
            backgroundColor: '#fafafa',
          }}
        >
          {fanInfo ? (
            <div style={{ fontSize: '14px', lineHeight: '1.5' }}>
              <div>
                <strong>이름:</strong> {fanInfo.name}
              </div>
              {fanInfo.age && (
                <div>
                  <strong>나이:</strong> {fanInfo.age}세
                </div>
              )}
              {fanInfo.location && (
                <div>
                  <strong>지역:</strong> {fanInfo.location}
                </div>
              )}
              {fanInfo.favoriteMembers &&
                fanInfo.favoriteMembers.length > 0 && (
                  <div>
                    <strong>최애:</strong> {fanInfo.favoriteMembers.join(', ')}
                  </div>
                )}
              {fanInfo.fanSince && (
                <div>
                  <strong>팬 시작:</strong> {fanInfo.fanSince}
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                color: '#999',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              Fan 정보 상세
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
            backgroundColor: '#e9e9e9',
            padding: '8px 12px',
            borderBottom: '1px solid #999',
            fontWeight: 'bold',
            fontSize: '16px',
            textAlign: 'center',
          }}
        >
          이전 대화
        </div>

        <div
          style={{
            flex: 1,
            padding: '12px',
            overflowY: 'auto',
            backgroundColor: '#fafafa',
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
                          backgroundColor: '#e3f2fd',
                          color: '#1976d2',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          border: '1px solid #bbdefb',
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
                color: '#999',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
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
