import React from 'react';
import logoImage from '../../../assets/muse-eum-black.png';
import { useTimer } from '../../../hooks/useTimer';

const Header: React.FC = () => {
  const currentTime = useTimer();

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '10px 20px',
      backgroundColor: 'white',
      borderBottom: '2px solid #ddd',
      height: '75px',
      flexShrink: 0,
      position: 'relative'
    }}>
      {/* 로고 */}
      <div style={{
        border: '2px solid #fff',
        padding: '6px 12px',
        flexShrink: 0
      }}>
        <img 
          src={logoImage} 
          alt="MUSE:EUM" 
          style={{ 
            height: '35px', 
            width: 'auto', 
            margin: 0,
            objectFit: 'contain'
          }} 
        />
      </div>

      {/* 중앙 정보 */}
      <div style={{ 
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center'
      }}>
        <div style={{
          padding: '3px 10px',
          marginBottom: '3px',
          fontSize: '11px',
          whiteSpace: 'nowrap'
        }}>
          (250726) 운유 (ONEW) 2ND ALBUM [PERCENT] 발매기념 팬싸인회
        </div>
        <div style={{
          border: '2px solid #000',
          padding: '6px 16px',
          fontSize: '20px',
          fontWeight: 'bold',
          backgroundColor: 'white'
        }}>
          {currentTime}
        </div>
      </div>

      {/* 입장 정보 */}
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{
          border: '1px solid #666',
          padding: '4px 10px',
          backgroundColor: '#e9e9e9',
          marginBottom: '3px',
          fontSize: '12px',
          whiteSpace: 'nowrap'
        }}>
          입장번호 / 전체인원
        </div>
        <div style={{
          border: '1px solid #666',
          padding: '4px 10px',
          backgroundColor: '#e9e9e9',
          marginBottom: '3px',
          fontSize: '12px',
          whiteSpace: 'nowrap'
        }}>
          남은 대기인원 &nbsp;&nbsp; N
        </div>
      </div>
    </div>
  );
};

export default Header;