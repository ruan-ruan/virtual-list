// Web Worker for virtual list calculations
self.onmessage = (e) => {
  const { action, payload } = e.data;
  
  if (action === 'calculateVisible') {
    const { data, scrollTop, itemHeight, buffer, visibleCount } = payload;
    
    // 计算可见区域的起始和结束索引
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer);
    const endIndex = Math.min(data.length, startIndex + visibleCount + buffer * 2);
    const visibleData = data.slice(startIndex, endIndex);
    
    // 发送计算结果回主线程
    self.postMessage({ startIndex, endIndex, visibleData });
  }
};
