import { createApp } from 'vue';
import IntersectionVirtualList from './IntersectionVirtualList.vue';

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
    IntersectionVirtualList
  },
  template: `
    <IntersectionVirtualList
      :data="millionData"
      :item-height="50"
      :visible-count="10"
      :buffer="5"
    />
  `,
  data() {
    console.time('Vue Intersection Observer Init');
    return {
      millionData
    };
  },
  mounted() {
    console.timeEnd('Vue Intersection Observer Init');
    console.log('Vue Intersection Observer 虚拟列表初始化完成');
  }
};

createApp(App).mount('#vue-root');
