import React from 'react';

const ScriptSection: React.FC = () => {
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
        대본
      </div>
      <div
        style={{
          flex: 1,
          padding: '12px',
          overflowY: 'auto',
          fontSize: '14px',
          lineHeight: '1.5',
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <div
            style={{
              fontWeight: 'bold',
              color: '#333',
              marginBottom: '8px',
              borderBottom: '1px solid #ddd',
              paddingBottom: '4px',
            }}
          >
            주연
          </div>
          <div style={{ color: '#666' }}>
            주연 대본 상세 내용이 여기에 표시됩니다. 스크롤하여 더 많은 내용을
            볼 수 있습니다.
            <br />
            <br />
            아티스트와의 대화에서 사용할 수 있는 대본과 가이드라인이 포함되어
            있습니다.
          </div>
        </div>

        <div>
          <div
            style={{
              fontWeight: 'bold',
              color: '#333',
              marginBottom: '8px',
              borderBottom: '1px solid #ddd',
              paddingBottom: '4px',
            }}
          >
            현재
          </div>
          <div style={{ color: '#666' }}>
            현재 상황에 대한 정보와 진행 상황이 여기에 표시됩니다.
            <br />
            <br />
            실시간으로 업데이트되는 내용을 확인할 수 있습니다.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScriptSection;
