<template>
  <div
    ref="containerRef"
    class="worker-virtual-list"
    :style="containerStyle"
    @scroll="handleScroll"
  >
    <div
      class="items-container"
      :style="{ height: totalHeight + 'px' }"
    >
      <div
        class="visible-container"
        :style="{
          transform: `translate3d(0, ${offsetY}px, 0)`,
          willChange: 'transform',
          width: '100%'
        }"
      >
        <div
          v-for="(item, index) in visibleData"
          :key="startIndex + index"
          class="virtual-list-item"
          :style="{ height: itemHeight + 'px' }"
          @mouseenter="handleMouseEnter($event)"
          @mouseleave="handleMouseLeave($event)"
        >
          {{ item }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
  data: {
    type: Array,
    required: true
  },
  itemHeight: {
    type: Number,
    default: 50
  },
  visibleCount: {
    type: Number,
    default: 10
  },
  buffer: {
    type: Number,
    default: 5
  },
  workerPath: {
    type: String,
    default: './src/native/worker.js'
  }
});

const containerRef = ref(null);
const startIndex = ref(0);
const visibleData = ref([]);
const worker = ref(null);
const useFallback = ref(false);
let lastScrollTime = 0;

const containerStyle = computed(() => {
  return {
    height: `${props.visibleCount * props.itemHeight}px`,
    overflow: 'auto',
    position: 'relative',
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#fff'
  };
});

const totalHeight = computed(() => {
  return props.data.length * props.itemHeight;
});

const offsetY = computed(() => {
  return startIndex.value * props.itemHeight;
});

// 初始化Web Worker
onMounted(() => {
  try {
    worker.value = new Worker(props.workerPath);
    worker.value.onmessage = (e) => {
      const { startIndex: newStartIndex, visibleData: newVisibleData } = e.data;
      startIndex.value = newStartIndex;
      visibleData.value = newVisibleData;
    };
    
    worker.value.onerror = (error) => {
      console.error('Web Worker error:', error);
      useFallback.value = true;
    };
  } catch (error) {
    console.error('Failed to initialize Web Worker:', error);
    useFallback.value = true;
  }
  
  // 初始计算可见数据
  if (props.data.length > 0) {
    const initialStartIndex = 0;
    const initialEndIndex = Math.min(props.data.length, initialStartIndex + props.visibleCount + props.buffer * 2);
    visibleData.value = props.data.slice(initialStartIndex, initialEndIndex);
  }
});

// 清理Web Worker
onUnmounted(() => {
  if (worker.value) {
    worker.value.terminate();
  }
});

// 处理滚动事件
const handleScroll = () => {
  const now = Date.now();
  if (now - lastScrollTime >= 16) {
    lastScrollTime = now;
    if (containerRef.value) {
      const scrollTop = containerRef.value.scrollTop;
      
      if (worker.value && !useFallback.value) {
        // 使用Web Worker计算
        worker.value.postMessage({
          action: 'calculateVisible',
          payload: {
            data: props.data,
            scrollTop,
            itemHeight: props.itemHeight,
            buffer: props.buffer,
            visibleCount: props.visibleCount
          }
        });
      } else {
        // 降级到主线程计算
        const newStartIndex = Math.max(0, Math.floor(scrollTop / props.itemHeight) - props.buffer);
        const newEndIndex = Math.min(props.data.length, newStartIndex + props.visibleCount + props.buffer * 2);
        visibleData.value = props.data.slice(newStartIndex, newEndIndex);
        startIndex.value = newStartIndex;
      }
    }
  }
};

// 处理鼠标悬停
const handleMouseEnter = (event) => {
  event.currentTarget.style.backgroundColor = '#f0f0f0';
};

const handleMouseLeave = (event) => {
  event.currentTarget.style.backgroundColor = '#fff';
};

// 监听数据变化
watch(
  () => props.data.length,
  (newLength) => {
    if (newLength > 0) {
      const initialStartIndex = 0;
      const initialEndIndex = Math.min(newLength, initialStartIndex + props.visibleCount + props.buffer * 2);
      visibleData.value = props.data.slice(initialStartIndex, initialEndIndex);
    }
  }
);
</script>

<style scoped>
.worker-virtual-list {
  width: 100%;
}

.items-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.visible-container {
  position: relative;
}

.virtual-list-item {
  width: 100%;
  padding: 15px;
  box-sizing: border-box;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #eee;
  transition: background-color 0.2s ease;
  cursor: pointer;
  background-color: #fff;
}
</style>