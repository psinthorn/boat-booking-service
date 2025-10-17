'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface TouchGesture {
  type: 'swipe' | 'tap' | 'longPress' | 'pinch' | 'pan';
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  velocity?: number;
  scale?: number;
  deltaX?: number;
  deltaY?: number;
}

export interface TouchGestureOptions {
  onSwipe?: (gesture: TouchGesture) => void;
  onTap?: (gesture: TouchGesture) => void;
  onLongPress?: (gesture: TouchGesture) => void;
  onPinch?: (gesture: TouchGesture) => void;
  onPan?: (gesture: TouchGesture) => void;
  swipeThreshold?: number;
  longPressDelay?: number;
  tapTimeout?: number;
  preventDefault?: boolean;
}

export function useTouchGestures(options: TouchGestureOptions = {}) {
  const {
    onSwipe,
    onTap,
    onLongPress,
    onPinch,
    onPan,
    swipeThreshold = 50,
    longPressDelay = 500,
    tapTimeout = 300,
    preventDefault = true,
  } = options;

  const elementRef = useRef<HTMLElement | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const [pressTimer, setPressTimer] = useState<NodeJS.Timeout | null>(null);
  
  // Touch state
  const touchState = useRef({
    startX: 0,
    startY: 0,
    startTime: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    initialDistance: 0,
    lastScale: 1,
    isDragging: false,
    touches: 0,
  });

  const getDistance = (touch1: Touch, touch2: Touch) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getGestureData = useCallback((endX: number, endY: number, endTime: number): TouchGesture => {
    const deltaX = endX - touchState.current.startX;
    const deltaY = endY - touchState.current.startY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const duration = endTime - touchState.current.startTime;
    const velocity = distance / duration;

    let direction: 'up' | 'down' | 'left' | 'right' | undefined;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      direction = deltaX > 0 ? 'right' : 'left';
    } else {
      direction = deltaY > 0 ? 'down' : 'up';
    }

    return {
      type: 'swipe',
      direction,
      distance,
      velocity,
      deltaX,
      deltaY,
    };
  }, []);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (preventDefault) {
      e.preventDefault();
    }

    const touch = e.touches[0];
    const currentTime = Date.now();
    
    touchState.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: currentTime,
      lastX: touch.clientX,
      lastY: touch.clientY,
      lastTime: currentTime,
      initialDistance: 0,
      lastScale: 1,
      isDragging: false,
      touches: e.touches.length,
    };

    if (e.touches.length === 2) {
      touchState.current.initialDistance = getDistance(e.touches[0], e.touches[1]);
    }

    setIsPressed(true);

    // Set up long press timer
    if (onLongPress) {
      const timer = setTimeout(() => {
        onLongPress({
          type: 'longPress',
          deltaX: 0,
          deltaY: 0,
        });
        setIsPressed(false);
      }, longPressDelay);
      setPressTimer(timer);
    }
  }, [onLongPress, longPressDelay, preventDefault]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (preventDefault) {
      e.preventDefault();
    }

    const touch = e.touches[0];
    const currentTime = Date.now();
    
    // Clear long press timer if moving
    if (pressTimer) {
      clearTimeout(pressTimer);
      setPressTimer(null);
    }

    // Handle pinch gesture
    if (e.touches.length === 2 && onPinch) {
      const currentDistance = getDistance(e.touches[0], e.touches[1]);
      const scale = currentDistance / touchState.current.initialDistance;
      
      if (Math.abs(scale - touchState.current.lastScale) > 0.01) {
        onPinch({
          type: 'pinch',
          scale,
          deltaX: touch.clientX - touchState.current.startX,
          deltaY: touch.clientY - touchState.current.startY,
        });
        touchState.current.lastScale = scale;
      }
      return;
    }

    // Handle pan gesture
    if (onPan && touchState.current.isDragging) {
      onPan({
        type: 'pan',
        deltaX: touch.clientX - touchState.current.lastX,
        deltaY: touch.clientY - touchState.current.lastY,
      });
    }

    touchState.current.lastX = touch.clientX;
    touchState.current.lastY = touch.clientY;
    touchState.current.lastTime = currentTime;
    touchState.current.isDragging = true;
  }, [onPinch, onPan, pressTimer, preventDefault]);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (preventDefault) {
      e.preventDefault();
    }

    const currentTime = Date.now();
    const touch = e.changedTouches[0];

    // Clear long press timer
    if (pressTimer) {
      clearTimeout(pressTimer);
      setPressTimer(null);
    }

    setIsPressed(false);

    if (!touchState.current.isDragging) {
      // Handle tap
      if (onTap && currentTime - touchState.current.startTime < tapTimeout) {
        onTap({
          type: 'tap',
          deltaX: touch.clientX - touchState.current.startX,
          deltaY: touch.clientY - touchState.current.startY,
        });
      }
    } else {
      // Handle swipe
      const gestureData = getGestureData(touch.clientX, touch.clientY, currentTime);
      
      if (onSwipe && gestureData.distance && gestureData.distance > swipeThreshold) {
        onSwipe(gestureData);
      }
    }

    // Reset state
    touchState.current.isDragging = false;
  }, [onTap, onSwipe, pressTimer, tapTimeout, swipeThreshold, getGestureData, preventDefault]);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Add touch event listeners
    element.addEventListener('touchstart', handleTouchStart, { passive: !preventDefault });
    element.addEventListener('touchmove', handleTouchMove, { passive: !preventDefault });
    element.addEventListener('touchend', handleTouchEnd, { passive: !preventDefault });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
      
      if (pressTimer) {
        clearTimeout(pressTimer);
      }
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, pressTimer, preventDefault]);

  return {
    ref: elementRef,
    isPressed,
  };
}

// Hook for pull-to-refresh functionality
export function usePullToRefresh(onRefresh: () => Promise<void> | void, threshold = 80) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const containerRef = useRef<HTMLElement | null>(null);

  const { ref: gestureRef } = useTouchGestures({
    onPan: ({ deltaY }) => {
      if (window.scrollY === 0 && deltaY && deltaY > 0 && !isRefreshing) {
        setPullDistance(Math.min(deltaY, threshold * 1.5));
      }
    },
    onSwipe: async ({ direction, distance }) => {
      if (direction === 'down' && distance && distance > threshold && window.scrollY === 0 && !isRefreshing) {
        setIsRefreshing(true);
        setPullDistance(0);
        
        try {
          await onRefresh();
        } finally {
          setIsRefreshing(false);
        }
      } else {
        setPullDistance(0);
      }
    },
  });

  useEffect(() => {
    // Sync refs
    if (containerRef.current) {
      gestureRef.current = containerRef.current;
    }
  }, [gestureRef]);

  const pullIndicatorStyle = {
    transform: `translateY(${Math.max(0, pullDistance - threshold)}px)`,
    opacity: Math.min(1, pullDistance / threshold),
  };

  const isActivated = pullDistance >= threshold;

  return {
    ref: containerRef,
    isRefreshing,
    pullDistance,
    isActivated,
    pullIndicatorStyle,
  };
}

// Hook for swipe navigation
export function useSwipeNavigation(
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  threshold = 100
) {
  const { ref } = useTouchGestures({
    onSwipe: ({ direction, distance }) => {
      if (distance && distance > threshold) {
        if (direction === 'left' && onSwipeLeft) {
          onSwipeLeft();
        } else if (direction === 'right' && onSwipeRight) {
          onSwipeRight();
        }
      }
    },
  });

  return { ref };
}

export default useTouchGestures;