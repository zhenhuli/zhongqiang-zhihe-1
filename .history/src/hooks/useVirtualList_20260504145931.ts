import { useRef, useState, useEffect, useCallback } from 'react';

interface VirtualListOptions<T> {
  items: T[];
  itemHeight: number;
  overscan?: number;
  onVisibleRangeChange?: (start: number, end: number) => void;
}

interface VirtualListResult<T> {
  containerRef: React.RefObject<HTMLDivElement>;
  visibleItems: { index: number; item: T; offsetTop: number }[];
  totalHeight: number;
  scrollToIndex: (index: number) => void;
}

export function useVirtualList<T>({
  items,
  itemHeight,
  overscan = 3,
  onVisibleRangeChange,
}: VirtualListOptions<T>): VirtualListResult<T> {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });

  const calculateVisibleRange = useCallback(() => {
    const container = containerRef.current;
    if (!container) return { start: 0, end: 20 };

    const { scrollTop, clientHeight } = container;
    
    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(clientHeight / itemHeight);
    const end = Math.min(items.length, Math.ceil(scrollTop / itemHeight) + visibleCount + overscan);

    return { start, end };
  }, [itemHeight, overscan, items.length]);

  const handleScroll = useCallback(() => {
    const { start, end } = calculateVisibleRange();
    setVisibleRange({ start, end });
    
    if (onVisibleRangeChange) {
      onVisibleRangeChange(start, end);
    }
  }, [calculateVisibleRange, onVisibleRangeChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    handleScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);

  useEffect(() => {
    handleScroll();
  }, [items.length, handleScroll]);

  const scrollToIndex = useCallback((index: number) => {
    const container = containerRef.current;
    if (!container) return;
    
    container.scrollTop = index * itemHeight;
  }, [itemHeight]);

  const visibleItems = [];
  for (let i = visibleRange.start; i < visibleRange.end; i++) {
    if (i < items.length) {
      visibleItems.push({
        index: i,
        item: items[i],
        offsetTop: i * itemHeight,
      });
    }
  }

  const totalHeight = items.length * itemHeight;

  return {
    containerRef,
    visibleItems,
    totalHeight,
    scrollToIndex,
  };
}
