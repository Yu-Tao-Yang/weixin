import { useState, useEffect, useRef } from 'react';

// 提供每秒刷新的当前时间，用于驱动列车位置实时更新
export const useNow = (intervalMs: number = 1000): Date => {
  const [now, setNow] = useState<Date>(new Date());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setNow(new Date());
    }, intervalMs);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [intervalMs]);

  return now;
};
