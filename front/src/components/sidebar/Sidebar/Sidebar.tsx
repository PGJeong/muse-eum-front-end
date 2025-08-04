import React from 'react';
import ScriptSection from '../ScriptSection';
import ChatSection from '../ChatSection.tsx';

const Sidebar: React.FC = () => {
  return (
    <div style={{
      width: '300px',
      minWidth: '300px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    }}>
      <ScriptSection />
      <ChatSection />
    </div>
  );
};

export default Sidebar;