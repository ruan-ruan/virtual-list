import { createApp } from 'vue';
import VirtualList from './VirtualList.vue';

// 生成百万级测试数据
function generateData(count) {
  const data = [];
  for (let i = 1; i <= count; i++) {
    data.push(`Item ${i}`);
  }
  return data;
}

const millionData = generateData(1000000);

const App = {
  components: {
    VirtualList
  },
  template: `
    <VirtualList
      :data="millionData"
      :item-height="50"
      :visible-count="10"
      :buffer="5"
    />
  `,
  data() {
    return {
      millionData
    };
  }
};

createApp(App).mount('#vue-root');