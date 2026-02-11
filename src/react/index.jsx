import React from 'react';
import ReactDOM from 'react-dom/client';
import VirtualList from './VirtualList';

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
  return (
    <VirtualList
      data={millionData}
      itemHeight={50}
      visibleCount={10}
      buffer={5}
    />
  );
};

const root = ReactDOM.createRoot(document.getElementById('react-root'));
root.render(<App />);