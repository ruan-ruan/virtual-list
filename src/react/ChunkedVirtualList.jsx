import React, { useState, useRef, useCallback } from 'react';

const ChunkedVirtualList = ({ data, itemHeight = 50, visibleCount = 10, buffer = 5, chunkSize = 100 }) => {
  const containerRef = useRef(null);
  const [visibleChunks, setVisibleChunks] = useState(new Set());
  const [scrollTop, setScrollTop] = useState(0);
  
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
  
  const handleScroll = useCallback(
    throttle(() => {
      if (containerRef.current) {
        const newScrollTop = containerRef.current.scrollTop;
        setScrollTop(newScrollTop);
        
        // 计算当前可见的段
        const startItem = Math.max(0, Math.floor(newScrollTop / itemHeight) - 50);
        const endItem = Math.min(data.length, startItem + visibleCount + 100);
        
        const newChunks = new Set();
        for (let i = startItem; i < endItem; i += chunkSize) {
          newChunks.add(Math.floor(i / chunkSize));
        }
        
        setVisibleChunks(newChunks);
      }
    }, 16),
    [data.length, itemHeight, visibleCount, chunkSize]
  );
  
  const totalHeight = data.length * itemHeight;
  const containerHeight = visibleCount * itemHeight;
  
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
        {Array.from(visibleChunks).map(chunkIndex => {
          const start = chunkIndex * chunkSize;
          const end = Math.min(data.length, start + chunkSize);
          const chunkData = data.slice(start, end);
          
          return (
            <div
              key={chunkIndex}
              style={{
                position: 'absolute',
                top: `${start * itemHeight}px`,
                width: '100%',
                height: `${(end - start) * itemHeight}px`
              }}
            >
              {chunkData.map((item, index) => {
                const itemIndex = start + index;
                return (
                  <div
                    key={itemIndex}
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
          );
        })}
      </div>
    </div>
  );
};

export default ChunkedVirtualList;