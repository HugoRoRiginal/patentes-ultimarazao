import { useCallback, useRef, useState } from 'react';
import type React from 'react';
import type { AppTab } from '../types/ranks';
import { triggerGestureTick } from '../utils/feedback';

export const PRIMARY_SWIPE_ORDER: readonly AppTab[] = [
  'explore',
  'quiz',
  'tools',
  'polls',
  'about',
];

function tabToSwipeIndex(tab: AppTab): number {
  if (tab === 'compare') return 0;
  if (tab === 'quiz') return 1;
  if (tab === 'tools') return 2;
  if (tab === 'polls' || tab === 'chat' || tab === 'feed' || tab === 'pack' || tab === 'community') return 3;
  return 4;
}

function shouldIgnoreSwipeTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [role="slider"], [role="dialog"], .gm-style, [data-no-swipe]'
    )
  ) {
    return true;
  }

  // Never hijack horizontal scrolling inside carousels, tabs, or tables
  let el: HTMLElement | null = target;
  while (el && el !== document.body) {
    const style = window.getComputedStyle(el);
    const overflowX = style.overflowX;
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      el.scrollWidth > el.clientWidth + 4
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export type SwipeDirection = 'left' | 'right' | null;

interface UseSwipeTabOptions {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  enabled: boolean;
  hapticsEnabled: boolean;
}

export function useSwipeTabNavigation({
  activeTab,
  onSelectTab,
  enabled,
  hapticsEnabled,
}: UseSwipeTabOptions) {
  const startRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const [swipeDir, setSwipeDir] = useState<SwipeDirection>(null);
  const clearTimerRef = useRef<number | null>(null);

  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || e.touches.length !== 1) {
        startRef.current = null;
        return;
      }
      const touch = e.touches[0];
      // Preserve OS edge back/forward gestures
      if (touch.clientX < 24 || touch.clientX > window.innerWidth - 24) {
        startRef.current = null;
        return;
      }
      if (shouldIgnoreSwipeTarget(e.target)) {
        startRef.current = null;
        return;
      }
      startRef.current = { x: touch.clientX, y: touch.clientY, t: Date.now() };
    },
    [enabled]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const start = startRef.current;
      startRef.current = null;
      if (!enabled || !start || e.changedTouches.length !== 1) return;

      const touch = e.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const dt = Date.now() - start.t;

      if (dt > 650 || Math.abs(dx) < 72 || Math.abs(dx) < Math.abs(dy) * 1.75) {
        return;
      }

      const currentIdx = tabToSwipeIndex(activeTab);
      const nextIdx = dx < 0 ? currentIdx + 1 : currentIdx - 1;
      if (nextIdx < 0 || nextIdx >= PRIMARY_SWIPE_ORDER.length) return;

      const dir: SwipeDirection = dx < 0 ? 'left' : 'right';
      setSwipeDir(dir);
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => setSwipeDir(null), 240);

      triggerGestureTick(hapticsEnabled);
      onSelectTab(PRIMARY_SWIPE_ORDER[nextIdx]);
    },
    [activeTab, enabled, hapticsEnabled, onSelectTab]
  );

  const onTouchCancel = useCallback(() => {
    startRef.current = null;
  }, []);

  return {
    swipeDir,
    swipeHandlers: { onTouchStart, onTouchEnd, onTouchCancel },
  };
}

interface UseSwipeDownDismissOptions {
  onDismiss: () => void;
  enabled: boolean;
  hapticsEnabled?: boolean;
  threshold?: number;
}

export function useSwipeDownDismiss({
  onDismiss,
  enabled,
  hapticsEnabled = true,
  threshold = 85,
}: UseSwipeDownDismissOptions) {
  const startRef = useRef<{ y: number; t: number } | null>(null);
  const [offsetY, setOffsetY] = useState(0);
  const [dragging, setDragging] = useState(false);

  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || e.touches.length !== 1) return;
      startRef.current = { y: e.touches[0].clientY, t: Date.now() };
      setDragging(true);
    },
    [enabled]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const start = startRef.current;
      if (!enabled || !start || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - start.y;
      if (dy > 0) {
        setOffsetY(Math.min(dy, 240));
      } else {
        setOffsetY(0);
      }
    },
    [enabled]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const start = startRef.current;
      startRef.current = null;
      setDragging(false);
      if (!enabled || !start || e.changedTouches.length !== 1) {
        setOffsetY(0);
        return;
      }
      const dy = e.changedTouches[0].clientY - start.y;
      const dt = Math.max(1, Date.now() - start.t);
      const velocity = dy / dt;

      if (dy >= threshold || (dy >= 48 && velocity >= 0.45)) {
        triggerGestureTick(hapticsEnabled);
        setOffsetY(0);
        onDismiss();
      } else {
        setOffsetY(0);
      }
    },
    [enabled, hapticsEnabled, onDismiss, threshold]
  );

  const onTouchCancel = useCallback(() => {
    startRef.current = null;
    setDragging(false);
    setOffsetY(0);
  }, []);

  return {
    dragOffsetY: offsetY,
    isDragging: dragging,
    dragHandlers: { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel },
  };
}

interface UseHorizontalSwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  enabled: boolean;
  hapticsEnabled?: boolean;
  minDistance?: number;
}

export function useHorizontalSwipe({
  onSwipeLeft,
  onSwipeRight,
  enabled,
  hapticsEnabled = true,
  minDistance = 54,
}: UseHorizontalSwipeOptions) {
  const startRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || e.touches.length !== 1) return;
      startRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    },
    [enabled]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      const start = startRef.current;
      startRef.current = null;
      if (!enabled || !start || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      const dt = Date.now() - start.t;
      if (dt > 550 || Math.abs(dx) < minDistance || Math.abs(dx) < Math.abs(dy) * 1.5) return;

      if (dx < 0 && onSwipeLeft) {
        triggerGestureTick(hapticsEnabled);
        onSwipeLeft();
      } else if (dx > 0 && onSwipeRight) {
        triggerGestureTick(hapticsEnabled);
        onSwipeRight();
      }
    },
    [enabled, hapticsEnabled, minDistance, onSwipeLeft, onSwipeRight]
  );

  const onTouchCancel = useCallback(() => {
    startRef.current = null;
  }, []);

  return { onTouchStart, onTouchEnd, onTouchCancel };
}
