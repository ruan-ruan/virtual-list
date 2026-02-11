import React, { useState, useRef, useCallback, useEffect } from 'react';

const WorkerVirtualList = ({ data, itemHeight = 50, visibleCount = 10, buffer = 5, workerPath = './src/native/worker.js' }) => {
  const containerRef = useRef(null);
  const [startIndex, setStartIndex] = useState(0);
  const [visibleData, setVisibleData] = useState([]);
  const workerRef = useRef(null);
  const [useFallback, setUseFallback] = useState(false);
  
  // 初始化Web Worker
  useEffect(() => {
    try {
      workerRef.current = new Worker(workerPath);
      workerRef.current.onmessage = (e) => {
        const { startIndex: newStartIndex, visibleData: newVisibleData } = e.data;
        setStartIndex(newStartIndex);
        setVisibleData(newVisibleData);
      };
      
      workerRef.current.onerror = (error) => {
        console.error('Web Worker error:', error);
        setUseFallback(true);
      };
    } catch (error) {
      console.error('Failed to initialize Web Worker:', error);
      setUseFallback(true);
    }
    
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [workerPath]);
  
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
      if (!containerRef.current) return;
      
      const scrollTop = containerRef.current.scrollTop;
      
      if (workerRef.current && !useFallback) {
        // 使用Web Worker计算
        workerRef.current.postMessage({
          action: 'calculateVisible',
          payload: {
            data,
            scrollTop,
            itemHeight,
            buffer,
            visibleCount
          }
        });
      } else {
        // 降级到主线程计算
        const newStartIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer);
        const newEndIndex = Math.min(data.length, newStartIndex + visibleCount + buffer * 2);
        const newVisibleData = data.slice(newStartIndex, newEndIndex);
        setStartIndex(newStartIndex);
        setVisibleData(newVisibleData);
      }
    }, 16),
    [data, itemHeight, buffer, visibleCount, useFallback]
  );
  
  // 初始渲染时计算可见数据
  useEffect(() => {
    if (data.length > 0) {
      const initialStartIndex = 0;
      const initialEndIndex = Math.min(data.length, initialStartIndex + visibleCount + buffer * 2);
      setVisibleData(data.slice(initialStartIndex, initialEndIndex));
    }
  }, [data, visibleCount, buffer]);
  
  const totalHeight = data.length * itemHeight;
  const offsetY = startIndex * itemHeight;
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
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: totalHeight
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

export default WorkerVirtualList;