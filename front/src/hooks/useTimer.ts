import { useState, useEffect } from 'react';

export const useTimer = () => {
  const [currentTime, setCurrentTime] = useState('00:30');

  useEffect(() => {
    let seconds = 30;
    const timer = setInterval(() => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      setCurrentTime(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
      seconds++;
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return currentTime;
};