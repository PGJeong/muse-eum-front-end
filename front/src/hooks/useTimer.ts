import { useState, useEffect } from 'react';

export const useTimer = () => {
  const [currentTime, setCurrentTime] = useState('01:30');

  useEffect(() => {
    let seconds = 90; // 1분 30초 = 90초
    const timer = setInterval(() => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      setCurrentTime(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
      
      if (seconds > 0) {
        seconds--;
      }
      // 00:00에 도달하면 그 상태로 유지 (clearInterval하지 않음)
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return currentTime;
};