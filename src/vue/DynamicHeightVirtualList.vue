<template>
  <div
    ref="containerRef"
    class="dynamic-height-virtual-list"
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
          :style="{ minHeight: estimateHeight + 'px' }"
          ref="itemRefs"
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
import { ref, computed, onMounted, watch } from 'vue';

const props = defineProps({
  data: {
    type: Array,
    required: true
  },
  estimateHeight: {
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
  }
});

const containerRef = ref(null);
const itemRefs = ref([]);
const startIndex = ref(0);
const heights = ref(new Map()); // 缓存每个item的实际高度
let lastScrollTime = 0;

const containerStyle = computed(() => {
  return {
    height: `${props.visibleCount * props.estimateHeight}px`,
    overflow: 'auto',
    position: 'relative',
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#fff'
  };
});

// 计算总高度
const totalHeight = computed(() => {
  let height = 0;
  for (let i = 0; i < props.data.length; i++) {
    height += heights.value.get(i) || props.estimateHeight;
  }
  return height;
});

// 计算可见数据
const endIndex = computed(() => {
  return Math.min(props.data.length, startIndex.value + props.visibleCount + props.buffer * 2);
});

const visibleData = computed(() => {
  return props.data.slice(startIndex.value, endIndex.value);
});

// 计算偏移量
const offsetY = computed(() => {
  let offset = 0;
  for (let i = 0; i < startIndex.value; i++) {
    offset += heights.value.get(i) || props.estimateHeight;
  }
  return offset;
});

// 二分查找找到当前滚动位置对应的索引
const findIndexByScrollTop = (scrollTop) => {
  let low = 0, high = props.data.length - 1;
  let currentIndex = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    let midOffset = 0;
    for (let i = 0; i < mid; i++) {
      midOffset += heights.value.get(i) || props.estimateHeight;
    }
    if (midOffset <= scrollTop) {
      currentIndex = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return currentIndex;
};

// 处理滚动事件
const handleScroll = () => {
  const now = Date.now();
  if (now - lastScrollTime >= 16) {
    lastScrollTime = now;
    if (containerRef.value) {
      const scrollTop = containerRef.value.scrollTop;
      const currentIndex = findIndexByScrollTop(scrollTop);
      const newStartIndex = Math.max(0, currentIndex - props.buffer);
      startIndex.value = newStartIndex;
    }
  }
};

// 测量元素高度
const measureHeights = () => {
  itemRefs.value.forEach((el, index) => {
    if (el) {
      const actualIndex = startIndex.value + index;
      const actualHeight = el.offsetHeight;
      if (actualHeight !== heights.value.get(actualIndex)) {
        heights.value.set(actualIndex, actualHeight);
      }
    }
  });
};

// 处理鼠标悬停
const handleMouseEnter = (event) => {
  event.currentTarget.style.backgroundColor = '#f0f0f0';
};

const handleMouseLeave = (event) => {
  event.currentTarget.style.backgroundColor = '#fff';
};

// 监听可见数据变化，测量高度
watch(
  visibleData,
  () => {
    // 延迟测量，确保DOM已经渲染
    setTimeout(measureHeights, 0);
  },
  { deep: true }
);

// 监听开始索引变化，测量高度
watch(
  startIndex,
  () => {
    setTimeout(measureHeights, 0);
  }
);

// 组件挂载后测量高度
onMounted(() => {
  setTimeout(measureHeights, 0);
});
</script>

<style scoped>
.dynamic-height-virtual-list {
  width: 100%;
}

.items-container {
  position: relative;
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