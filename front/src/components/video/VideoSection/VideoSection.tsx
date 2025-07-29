import React from 'react';
import ArtistCam from '../ArtistCam';
import FanCam from '../FanCam';
import SubtitleBar from '../SubtitleBar';

const VideoSection: React.FC = () => {
  return (
    <div style={{ 
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      minWidth: 0
    }}>
      
      {/* CAM 영역 (전체 확장) */}
      <div style={{
        display: 'flex',
        gap: '2px',
        flex: 1,
        minHeight: '300px'
      }}>
        <ArtistCam />
        <FanCam />
      </div>

      <SubtitleBar />
    </div>
  );
};

export default VideoSection;