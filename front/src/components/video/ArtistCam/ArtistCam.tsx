import React from 'react';
import juyeonImage from '../../../assets/juyeon.jpg';

const ArtistCam: React.FC = () => {
  return (
    <div style={{
      flex: 1,
      border: '2px solid #999',
      backgroundColor: '#f0f0f0',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden'
    }}>
      {/* 기본 아티스트 이미지 */}
      <img
        src={juyeonImage}
        alt="Artist Juyeon"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          const fallback = e.currentTarget.nextElementSibling as HTMLElement;
          if (fallback) {
            fallback.style.display = 'flex';
          }
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
      />
      {/* 이미지 로드 실패 시 폴백 */}
      <div style={{
        display: 'none',
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        color: '#666',
        backgroundColor: '#f0f0f0'
      }}>
        Artist CAM
      </div>
    </div>
  );
};

export default ArtistCam;