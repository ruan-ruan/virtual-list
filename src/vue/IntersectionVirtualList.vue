<template>
  <div
    ref="containerRef"
    class="intersection-virtual-list"
    :style="containerStyle"
  >
    <!-- 占位符元素，撑开高度 -->
    <div 
      class="placeholder"
      :style="{ height: totalHeight + 'px' }"
    />
    
    <!-- 可见元素容器 -->
    <div class="items-container">
      <!-- 观察目标元素（隐藏） -->
      <div
        v-for="index in data.length"
        :key="`target-${index - 1}`"
        :data-index="index - 1"
        ref="targetRefs"
        class="observer-target"
        :style="{
          position: 'absolute',
          top: `${(index - 1) * itemHeight}px`,
          height: itemHeight + 'px',
          width: '100%'
        }"
      />
      
      <!-- 实际渲染的可见元素 -->
      <div
        v-for="index in visibleItems"
        :key="`item-${index}`"
        class="virtual-list-item"
        :style="{
          position: 'absolute',
          top: `${index * itemHeight}px`,
          height: itemHeight + 'px'
        }"
        @mouseenter="handleMouseEnter($event)"
        @mouseleave="handleMouseLeave($event)"
      >
        {{ data[index] }}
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
  }
});

const containerRef = ref(null);
const targetRefs = ref([]);
const visibleItems = ref(new Set());
const observer = ref(null);

const containerStyle = computed(() => {
  return {
    height: `${props.visibleCount * props.itemHeight}px`,
    overflow: 'auto',
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#fff',
    position: 'relative'
  };
});

const totalHeight = computed(() => {
  return props.data.length * props.itemHeight;
});

// 初始化 Intersection Observer
const initObserver = () => {
  if (!containerRef.value) return;
  
  // 计算根边距（缓冲区）
  const bufferHeight = props.buffer * props.itemHeight;
  const rootMargin = `${bufferHeight}px 0px ${bufferHeight}px 0px`;
  
  observer.value = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const index = parseInt(entry.target.dataset.index);
        if (entry.isIntersecting) {
          visibleItems.value.add(index);
        } else {
          visibleItems.value.delete(index);
        }
      });
    },
    {
      root: containerRef.value,
      rootMargin: rootMargin,
      threshold: 0.1
    }
  );
};

// 观察目标元素
const observeTargets = () => {
  if (!observer.value) return;
  
  // 清除现有观察
  observer.value.disconnect();
  
  // 观察新的目标元素
  targetRefs.value.forEach((target) => {
    if (target) {
      observer.value.observe(target);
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

// 生命周期钩子
onMounted(() => {
  initObserver();
  // 延迟观察，确保DOM已经渲染
  setTimeout(() => {
    observeTargets();
  }, 0);
});

onUnmounted(() => {
  if (observer.value) {
    observer.value.disconnect();
  }
});

// 监听数据变化
watch(
  () => props.data.length,
  () => {
    // 延迟观察，确保DOM已经更新
    setTimeout(() => {
      observeTargets();
    }, 0);
  }
);
</script>

<style scoped>
.intersection-virtual-list {
  width: 100%;
}

.placeholder {
  width: 100%;
}

.items-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.observer-target {
  opacity: 0;
  pointer-events: none;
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
  z-index: 1;
}
</style>