import React, { useState, useRef, useEffect, useCallback } from 'react';

const IntersectionVirtualList = ({ 
  data, 
  itemHeight = 50, 
  visibleCount = 10, 
  buffer = 5 
}) => {
  const containerRef = useRef(null);
  const [visibleItems, setVisibleItems] = useState(new Set());
  const observerRef = useRef(null);
  const itemsRef = useRef(new Map());
  
  // 初始化 Intersection Observer
  useEffect(() => {
    if (!containerRef.current) return;
    
    // 计算根边距（缓冲区）
    const bufferHeight = buffer * itemHeight;
    const rootMargin = `${bufferHeight}px 0px ${bufferHeight}px 0px`;
    
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = parseInt(entry.target.dataset.index);
          if (entry.isIntersecting) {
            setVisibleItems(prev => new Set(prev).add(index));
          } else {
            setVisibleItems(prev => {
              const newSet = new Set(prev);
              newSet.delete(index);
              return newSet;
            });
          }
        });
      },
      {
        root: containerRef.current,
        rootMargin: rootMargin,
        threshold: 0.1
      }
    );
    
    // 观察所有目标元素
    const targets = itemsRef.current;
    targets.forEach((target) => {
      if (target) {
        observerRef.current.observe(target);
      }
    });
    
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [itemHeight, buffer]);
  
  // 更新观察目标
  useEffect(() => {
    if (!observerRef.current) return;
    
    // 清除现有观察
    observerRef.current.disconnect();
    
    // 观察新的目标元素
    const targets = itemsRef.current;
    targets.forEach((target) => {
      if (target) {
        observerRef.current.observe(target);
      }
    });
  }, [data.length]);
  
  const totalHeight = data.length * itemHeight;
  const containerStyle = {
    height: `${visibleCount * itemHeight}px`,
    overflow: 'auto',
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#fff',
    position: 'relative'
  };
  
  return (
    <div ref={containerRef} style={containerStyle}>
      {/* 占位符元素，撑开高度 */}
      <div style={{ height: `${totalHeight}px`, width: '100%' }} />
      
      {/* 可见元素容器 */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%' }}>
        {/* 观察目标元素（隐藏） */}
        {data.map((_, index) => (
          <div
            key={`target-${index}`}
            data-index={index}
            ref={(el) => {
              if (el) {
                itemsRef.current.set(index, el);
              } else {
                itemsRef.current.delete(index);
              }
            }}
            style={{
              position: 'absolute',
              top: `${index * itemHeight}px`,
              height: `${itemHeight}px`,
              width: '100%',
              opacity: 0,
              pointerEvents: 'none'
            }}
          />
        ))}
        
        {/* 实际渲染的可见元素 */}
        {Array.from(visibleItems).map((index) => (
          <div
            key={`item-${index}`}
            style={{
              position: 'absolute',
              top: `${index * itemHeight}px`,
              height: `${itemHeight}px`,
              width: '100%',
              padding: '15px',
              borderBottom: '1px solid #eee',
              boxSizing: 'border-box',
              fontSize: '14px',
              color: '#333',
              transition: 'background-color 0.2s ease',
              cursor: 'pointer',
              backgroundColor: '#fff',
              zIndex: 1
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f0f0f0';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fff';
            }}
          >
            {data[index]}
          </div>
        ))}
      </div>
    </div>
  );
};

export default IntersectionVirtualList;