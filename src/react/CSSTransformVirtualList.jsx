import React, { useState, useRef, useCallback } from 'react';

const CSSTransformVirtualList = ({ data, itemHeight = 50, visibleCount = 10, buffer = 5 }) => {
  const containerRef = useRef(null);
  const [startIndex, setStartIndex] = useState(0);
  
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
  
  // 使用useCallback缓存滚动处理函数
  const handleScroll = useCallback(
    throttle(() => {
      if (containerRef.current) {
        const scrollTop = containerRef.current.scrollTop;
        const newStartIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer);
        setStartIndex(newStartIndex);
      }
    }, 16),
    [itemHeight, buffer]
  );
  
  const endIndex = Math.min(data.length, startIndex + visibleCount + buffer * 2);
  const visibleData = data.slice(startIndex, endIndex);
  const totalHeight = data.length * itemHeight;
  const offsetY = startIndex * itemHeight;
  
  return (
    <div
      ref={containerRef}
      style={{
        height: `${visibleCount * itemHeight}px`,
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
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: totalHeight
        }}
      >
        <div
          style={{
            // 使用translate3d触发GPU加速
            transform: `translate3d(0, ${offsetY}px, 0)`,
            willChange: 'transform', // 告诉浏览器将要变换，提前优化
            width: '100%'
          }}
        >
          {visibleData.map((item, index) => {
            const actualIndex = startIndex + index;
            return (
              <div
                key={actualIndex}
                style={{
                  height: itemHeight,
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

export default CSSTransformVirtualList;