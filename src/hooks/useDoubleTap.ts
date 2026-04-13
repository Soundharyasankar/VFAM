import { useCallback, useEffect, useRef } from "react";

type Options = {
  onSingleTap: () => void;
  onDoubleTap: () => void;
  delay?: number;
};

export const useDoubleTap = ({ onSingleTap, onDoubleTap, delay = 300 }: Options) => {
  const lastTapRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePress = useCallback(() => {
    const now = Date.now();
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (now - lastTapRef.current < delay) {
      onDoubleTap();
    } else {
      timeoutRef.current = setTimeout(() => {
        onSingleTap();
      }, delay - 50);
    }

    lastTapRef.current = now;
  }, [delay, onDoubleTap, onSingleTap]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return handlePress;
};
