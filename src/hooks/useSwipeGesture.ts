import { useState, useRef, useCallback, TouchEvent } from 'react';

interface SwipeState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isSwiping: boolean;
  direction: 'left' | 'right' | 'up' | 'down' | null;
}

interface SwipeConfig {
  threshold?: number;
  preventScrollOnSwipe?: boolean;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
}

interface SwipeHandlers {
  onTouchStart: (e: TouchEvent) => void;
  onTouchMove: (e: TouchEvent) => void;
  onTouchEnd: (e: TouchEvent) => void;
}

interface UseSwipeReturn {
  handlers: SwipeHandlers;
  swipeOffset: number;
  isSwiping: boolean;
  direction: 'left' | 'right' | 'up' | 'down' | null;
  reset: () => void;
}

export function useSwipeGesture(config: SwipeConfig = {}): UseSwipeReturn {
  const {
    threshold = 50,
    preventScrollOnSwipe = false,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
  } = config;

  const [swipeState, setSwipeState] = useState<SwipeState>({
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    isSwiping: false,
    direction: null,
  });

  const [swipeOffset, setSwipeOffset] = useState(0);
  const isSwipingRef = useRef(false);

  const reset = useCallback(() => {
    setSwipeState({
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      isSwiping: false,
      direction: null,
    });
    setSwipeOffset(0);
    isSwipingRef.current = false;
  }, []);

  const onTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    setSwipeState({
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: touch.clientX,
      currentY: touch.clientY,
      isSwiping: true,
      direction: null,
    });
    isSwipingRef.current = true;
  }, []);

  const onTouchMove = useCallback((e: TouchEvent) => {
    if (!isSwipingRef.current) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - swipeState.startX;
    const deltaY = touch.clientY - swipeState.startY;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    // Determine direction
    let direction: 'left' | 'right' | 'up' | 'down' | null = null;
    if (absDeltaX > absDeltaY) {
      direction = deltaX > 0 ? 'right' : 'left';
      setSwipeOffset(deltaX);
      if (preventScrollOnSwipe && absDeltaX > 10) {
        e.preventDefault();
      }
    } else {
      direction = deltaY > 0 ? 'down' : 'up';
    }

    setSwipeState((prev) => ({
      ...prev,
      currentX: touch.clientX,
      currentY: touch.clientY,
      direction,
    }));
  }, [swipeState.startX, swipeState.startY, preventScrollOnSwipe]);

  const onTouchEnd = useCallback((e: TouchEvent) => {
    if (!isSwipingRef.current) return;

    const deltaX = swipeState.currentX - swipeState.startX;
    const deltaY = swipeState.currentY - swipeState.startY;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    // Check if swipe threshold was met
    if (absDeltaX > absDeltaY && absDeltaX > threshold) {
      if (deltaX > 0) {
        onSwipeRight?.();
      } else {
        onSwipeLeft?.();
      }
    } else if (absDeltaY > absDeltaX && absDeltaY > threshold) {
      if (deltaY > 0) {
        onSwipeDown?.();
      } else {
        onSwipeUp?.();
      }
    }

    reset();
  }, [swipeState, threshold, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, reset]);

  return {
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
    swipeOffset,
    isSwiping: swipeState.isSwiping,
    direction: swipeState.direction,
    reset,
  };
}

// Hook for swipeable list items with reveal actions
interface SwipeableItemConfig {
  leftAction?: () => void;
  rightAction?: () => void;
  leftThreshold?: number;
  rightThreshold?: number;
  maxSwipe?: number;
}

export function useSwipeableItem(config: SwipeableItemConfig = {}) {
  const {
    leftAction,
    rightAction,
    leftThreshold = 80,
    rightThreshold = 80,
    maxSwipe = 120,
  } = config;

  const [offset, setOffset] = useState(0);
  const [isRevealed, setIsRevealed] = useState<'left' | 'right' | null>(null);
  const startXRef = useRef(0);
  const currentOffsetRef = useRef(0);

  const onTouchStart = useCallback((e: TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    currentOffsetRef.current = offset;
  }, [offset]);

  const onTouchMove = useCallback((e: TouchEvent) => {
    const deltaX = e.touches[0].clientX - startXRef.current;
    let newOffset = currentOffsetRef.current + deltaX;

    // Apply resistance at edges
    if (newOffset > maxSwipe) {
      newOffset = maxSwipe + (newOffset - maxSwipe) * 0.2;
    } else if (newOffset < -maxSwipe) {
      newOffset = -maxSwipe + (newOffset + maxSwipe) * 0.2;
    }

    setOffset(newOffset);
  }, [maxSwipe]);

  const onTouchEnd = useCallback(() => {
    // Snap to revealed state or back to center
    if (offset > rightThreshold) {
      setOffset(maxSwipe);
      setIsRevealed('right');
    } else if (offset < -leftThreshold) {
      setOffset(-maxSwipe);
      setIsRevealed('left');
    } else {
      setOffset(0);
      setIsRevealed(null);
    }
  }, [offset, leftThreshold, rightThreshold, maxSwipe]);

  const executeAction = useCallback(() => {
    if (isRevealed === 'left' && leftAction) {
      leftAction();
    } else if (isRevealed === 'right' && rightAction) {
      rightAction();
    }
    setOffset(0);
    setIsRevealed(null);
  }, [isRevealed, leftAction, rightAction]);

  const reset = useCallback(() => {
    setOffset(0);
    setIsRevealed(null);
  }, []);

  return {
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
    offset,
    isRevealed,
    executeAction,
    reset,
  };
}

// Pull to refresh hook
interface PullToRefreshConfig {
  onRefresh: () => Promise<void>;
  threshold?: number;
  maxPull?: number;
}

export function usePullToRefresh(config: PullToRefreshConfig) {
  const { onRefresh, threshold = 80, maxPull = 120 } = config;

  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [canRefresh, setCanRefresh] = useState(false);
  const startYRef = useRef(0);
  const scrollTopRef = useRef(0);

  const onTouchStart = useCallback((e: TouchEvent, scrollTop: number) => {
    startYRef.current = e.touches[0].clientY;
    scrollTopRef.current = scrollTop;
  }, []);

  const onTouchMove = useCallback((e: TouchEvent) => {
    if (scrollTopRef.current > 0 || isRefreshing) return;

    const deltaY = e.touches[0].clientY - startYRef.current;
    if (deltaY > 0) {
      // Apply resistance
      const resistance = 0.4;
      const pull = Math.min(deltaY * resistance, maxPull);
      setPullDistance(pull);
      setCanRefresh(pull >= threshold);
    }
  }, [isRefreshing, maxPull, threshold]);

  const onTouchEnd = useCallback(async () => {
    if (canRefresh && !isRefreshing) {
      setIsRefreshing(true);
      setPullDistance(threshold);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
        setPullDistance(0);
        setCanRefresh(false);
      }
    } else {
      setPullDistance(0);
      setCanRefresh(false);
    }
  }, [canRefresh, isRefreshing, onRefresh, threshold]);

  return {
    pullDistance,
    isRefreshing,
    canRefresh,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
  };
}
