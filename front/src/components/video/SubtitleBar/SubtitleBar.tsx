import React from 'react';

const SubtitleBar: React.FC = () => {
  return (
    <div style={{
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
      flexShrink: 0
    }}>
      실시간 번역 자막
    </div>
  );
};

export default SubtitleBar;