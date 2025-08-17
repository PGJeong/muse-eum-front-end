import { useState, useEffect } from 'react';

export const useTimer = (shouldStart: boolean = true) => {
  const [currentTime, setCurrentTime] = useState('01:00');

  useEffect(() => {
    if (!shouldStart) {
      setCurrentTime('01:00');
      return;
    }

    let seconds = 60; // 1분 = 60초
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
  }, [shouldStart]);

  return currentTime;
};