import { useState, useCallback, useRef } from 'react';

const TOAST_DURATION_MS = 2500;

export const useToast = () => {
  const [message, setMessage] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setMessage(text);
    setIsVisible(true);
    timerRef.current = setTimeout(() => setIsVisible(false), TOAST_DURATION_MS);
  }, []);

  return { message, isVisible, showToast };
};
