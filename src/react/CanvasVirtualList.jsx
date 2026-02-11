import React, { useState, useRef, useCallback, useEffect } from 'react';

const CanvasVirtualList = ({ data, itemHeight = 50, visibleCount = 10, buffer = 5 }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [startIndex, setStartIndex] = useState(0);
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
  
  // 处理滚动事件
  const handleScroll = useCallback(
    throttle(() => {
      if (containerRef.current) {
        const newScrollTop = containerRef.current.scrollTop;
        setScrollTop(newScrollTop);
        const newStartIndex = Math.max(0, Math.floor(newScrollTop / itemHeight) - buffer);
        setStartIndex(newStartIndex);
      }
    }, 16),
    [itemHeight, buffer]
  );
  
  // 调整Canvas大小
  const resizeCanvas = useCallback(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }
  }, []);
  
  // 渲染Canvas内容
  const renderCanvas = useCallback(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const canvasHeight = canvas.height;
    const canvasWidth = canvas.width;
    
    // 清空画布
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // 计算可见区域的结束索引
    const endIndex = Math.min(data.length, startIndex + visibleCount + buffer * 2);
    
    // 计算滚动偏移量
    const offsetY = scrollTop % itemHeight;
    
    // 绘制可见项
    for (let i = startIndex; i < endIndex; i++) {
      const itemY = (i - startIndex) * itemHeight - offsetY;
      
      // 跳过画布外的项
      if (itemY > canvasHeight) break;
      if (itemY + itemHeight < 0) continue;
      
      // 绘制背景
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, itemY, canvasWidth, itemHeight);
      
      // 绘制边框
      ctx.strokeStyle = '#eee';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, itemY + itemHeight);
      ctx.lineTo(canvasWidth, itemY + itemHeight);
      ctx.stroke();
      
      // 绘制文本
      ctx.fillStyle = '#333';
      ctx.font = '14px Arial';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        data[i],
        15,
        itemY + itemHeight / 2
      );
    }
  }, [data, startIndex, scrollTop, itemHeight, visibleCount, buffer]);
  
  // 监听窗口大小变化
  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [resizeCanvas]);
  
  // 渲染Canvas
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);
  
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
      {/* 占位符元素，撑开高度 */}
      <div
        style={{
          height: `${totalHeight}px`,
          width: '100%'
        }}
      />
      
      {/* Canvas元素，用于绘制可见项 */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none' // 让Canvas不阻止滚动
        }}
      />
    </div>
  );
};

export default CanvasVirtualList;