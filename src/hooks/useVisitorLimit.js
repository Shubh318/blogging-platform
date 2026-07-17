import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

const LIMIT_MS = 120000; // 2 minutes in milliseconds (120000ms)
const TICK_MS = 1000;    // Tick every second

export function useVisitorLimit() {
  const { user } = useAuth();
  const [limitReached, setLimitReached] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    // If user is authenticated, visitor limit does not apply
    if (user) {
      setLimitReached(false);
      return;
    }

    // Get or set start time in sessionStorage to persist across refreshes
    let startTimeStr = sessionStorage.getItem('bv_visitor_start');
    if (!startTimeStr) {
      startTimeStr = Date.now().toString();
      sessionStorage.setItem('bv_visitor_start', startTimeStr);
    }
    
    const startTime = parseInt(startTimeStr, 10);

    const checkLimit = () => {
      const current = Date.now();
      const difference = current - startTime;
      
      if (difference >= LIMIT_MS) {
        setLimitReached(true);
        setElapsed(LIMIT_MS);
      } else {
        setLimitReached(false);
        setElapsed(difference);
      }
    };

    // Initial check
    checkLimit();

    const interval = setInterval(checkLimit, TICK_MS);

    return () => clearInterval(interval);
  }, [user]);

  const timeLeft = Math.max(0, LIMIT_MS - elapsed);
  const timeLeftSeconds = Math.ceil(timeLeft / 1000);

  return {
    limitReached,
    timeLeftSeconds,
    totalLimitMs: LIMIT_MS
  };
}
