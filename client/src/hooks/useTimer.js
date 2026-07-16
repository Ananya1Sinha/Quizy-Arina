import { useState, useEffect, useRef, useCallback } from 'react';

export const useTimer = (initialTime = 30, onExpire = null, onTick = null) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isActive, setIsActive] = useState(false);
  const timerId = useRef(null);
  
  // Save callbacks in refs to avoid restarting timer when they change
  const onExpireRef = useRef(onExpire);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onExpireRef.current = onExpire;
    onTickRef.current = onTick;
  }, [onExpire, onTick]);

  const start = useCallback(() => {
    setIsActive(true);
  }, []);

  const pause = useCallback(() => {
    setIsActive(false);
  }, []);

  const reset = useCallback((newTime = initialTime) => {
    setIsActive(false);
    setTimeLeft(newTime);
  }, [initialTime]);

  useEffect(() => {
    if (isActive) {
      timerId.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerId.current);
            setIsActive(false);
            if (onExpireRef.current) {
              onExpireRef.current();
            }
            return 0;
          }
          const nextTime = prev - 1;
          if (onTickRef.current) {
            onTickRef.current(nextTime);
          }
          return nextTime;
        });
      }, 1000);
    } else {
      if (timerId.current) {
        clearInterval(timerId.current);
      }
    }

    return () => {
      if (timerId.current) {
        clearInterval(timerId.current);
      }
    };
  }, [isActive]);

  return {
    timeLeft,
    isActive,
    start,
    pause,
    reset,
    setTimeLeft
  };
};

export default useTimer;
