import React, { useState, useRef, useCallback, useEffect } from 'react';

const DynamicHeightVirtualList = ({ data, estimateHeight = 50, visibleCount = 10, buffer = 5 }) => {
  const containerRef = useRef(null);
  const [startIndex, setStartIndex] = useState(0);
  const [heights, setHeights] = useState(new Map()); // 缓存每个item的实际高度
  const itemRefs = useRef(new Map());
  
  // 计算总高度
  const calculateTotalHeight = useCallback(() => {
    let height = 0;
    for (let i = 0; i < data.length; i++) {
      height += heights.get(i) || estimateHeight;
    }
    return height;
  }, [data.length, heights, estimateHeight]);
  
  // 计算指定索引的偏移量
  const calculateOffset = useCallback((index) => {
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += heights.get(i) || estimateHeight;
    }
    return offset;
  }, [heights, estimateHeight]);
  
  // 二分查找找到当前滚动位置对应的索引
  const findIndexByScrollTop = useCallback((scrollTop) => {
    let low = 0, high = data.length - 1;
    let currentIndex = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const midOffset = calculateOffset(mid);
      if (midOffset <= scrollTop) {
        currentIndex = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return currentIndex;
  }, [data.length, calculateOffset]);
  
  // 节流函数
  const throttle = (func, delay) => {
    let lastCall = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        return func.apply(this, args);
      }
    };
  };
  
  // 处理滚动事件
  const handleScroll = useCallback(
    throttle(() => {
      if (containerRef.current) {
        const scrollTop = containerRef.current.scrollTop;
        const currentIndex = findIndexByScrollTop(scrollTop);
        const newStartIndex = Math.max(0, currentIndex - buffer);
        setStartIndex(newStartIndex);
      }
    }, 16),
    [findIndexByScrollTop, buffer]
  );
  
  // 更新高度缓存
  const updateHeight = useCallback((index, height) => {
    setHeights(prev => {
      const newHeights = new Map(prev);
      newHeights.set(index, height);
      return newHeights;
    });
  }, []);
  
  // 测量元素高度
  const measureHeight = useCallback((index, el) => {
    if (el) {
      const actualHeight = el.offsetHeight;
      if (actualHeight !== heights.get(index)) {
        updateHeight(index, actualHeight);
      }
    }
  }, [heights, updateHeight]);
  
  const endIndex = Math.min(data.length, startIndex + visibleCount + buffer * 2);
  const visibleData = data.slice(startIndex, endIndex);
  const totalHeight = calculateTotalHeight();
  const offsetY = calculateOffset(startIndex);
  const containerHeight = visibleCount * estimateHeight;
  
  return (
    <div
      ref={containerRef}
      style={{
        height: `${containerHeight}px`,
        overflow: 'auto',
        position: 'relative',
        border: '1px solid #ccc',
        borderRadius: '4px',
        backgroundColor: '#fff'
      }}
      onScroll={handleScroll}
    >
      <div
        style={{
          height: `${totalHeight}px`,
          position: 'relative',
          width: '100%'
        }}
      >
        <div
          style={{
            transform: `translate3d(0, ${offsetY}px, 0)`,
            willChange: 'transform',
            width: '100%'
          }}
        >
          {visibleData.map((item, index) => {
            const actualIndex = startIndex + index;
            return (
              <div
                key={actualIndex}
                ref={(el) => {
                  itemRefs.current.set(actualIndex, el);
                  // 测量高度
                  if (el) {
                    setTimeout(() => measureHeight(actualIndex, el), 0);
                  }
                }}
                style={{
                  minHeight: estimateHeight,
                  padding: '15px',
                  borderBottom: '1px solid #eee',
                  boxSizing: 'border-box',
                  fontSize: '14px',
                  color: '#333',
                  transition: 'background-color 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f0f0';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#fff';
                }}
              >
                {item}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DynamicHeightVirtualList;