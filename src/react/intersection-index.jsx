import React from 'react';
import ReactDOM from 'react-dom/client';
import IntersectionVirtualList from './IntersectionVirtualList';

// 生成百万级测试数据
function generateData(count) {
  const data = [];
  for (let i = 1; i <= count; i++) {
    data.push(`Item ${i}`);
  }
  return data;
}

const millionData = generateData(1000000);

const App = () => {
  console.time('React Intersection Observer Init');
  
  const component = (
    <IntersectionVirtualList
      data={millionData}
      itemHeight={50}
      visibleCount={10}
      buffer={5}
    />
  );
  
  console.timeEnd('React Intersection Observer Init');
  return component;
};

const root = ReactDOM.createRoot(document.getElementById('react-root'));
root.render(<App />);
console.log('React Intersection Observer 虚拟列表初始化完成');
