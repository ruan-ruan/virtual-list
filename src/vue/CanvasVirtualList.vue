<template>
  <div
    ref="containerRef"
    class="canvas-virtual-list"
    :style="containerStyle"
    @scroll="handleScroll"
  >
    <!-- 占位符元素，撑开高度 -->
    <div 
      class="placeholder"
      :style="{ height: totalHeight + 'px' }"
    />
    
    <!-- Canvas元素，用于绘制可见项 -->
    <canvas
      ref="canvasRef"
      class="canvas-element"
      :style="canvasStyle"
    />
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
const canvasRef = ref(null);
const startIndex = ref(0);
const scrollTop = ref(0);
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

const canvasStyle = computed(() => {
  return {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none' // 让Canvas不阻止滚动
  };
});

const totalHeight = computed(() => {
  return props.data.length * props.itemHeight;
});

// 调整Canvas大小
const resizeCanvas = () => {
  if (canvasRef.value) {
    const canvas = canvasRef.value;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    renderCanvas();
  }
};

// 渲染Canvas内容
const renderCanvas = () => {
  if (!canvasRef.value || !containerRef.value) return;
  
  const canvas = canvasRef.value;
  const ctx = canvas.getContext('2d');
  const canvasHeight = canvas.height;
  const canvasWidth = canvas.width;
  
  // 清空画布
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  
  // 计算可见区域的结束索引
  const endIndex = Math.min(props.data.length, startIndex.value + props.visibleCount + props.buffer * 2);
  
  // 计算滚动偏移量
  const offsetY = scrollTop.value % props.itemHeight;
  
  // 绘制可见项
  for (let i = startIndex.value; i < endIndex; i++) {
    const itemY = (i - startIndex.value) * props.itemHeight - offsetY;
    
    // 跳过画布外的项
    if (itemY > canvasHeight) break;
    if (itemY + props.itemHeight < 0) continue;
    
    // 绘制背景
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, itemY, canvasWidth, props.itemHeight);
    
    // 绘制边框
    ctx.strokeStyle = '#eee';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, itemY + props.itemHeight);
    ctx.lineTo(canvasWidth, itemY + props.itemHeight);
    ctx.stroke();
    
    // 绘制文本
    ctx.fillStyle = '#333';
    ctx.font = '14px Arial';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      props.data[i],
      15,
      itemY + props.itemHeight / 2
    );
  }
};

// 处理滚动事件
const handleScroll = () => {
  const now = Date.now();
  if (now - lastScrollTime >= 16) {
    lastScrollTime = now;
    if (containerRef.value) {
      const newScrollTop = containerRef.value.scrollTop;
      scrollTop.value = newScrollTop;
      const newStartIndex = Math.max(0, Math.floor(newScrollTop / props.itemHeight) - props.buffer);
      if (newStartIndex !== startIndex.value) {
        startIndex.value = newStartIndex;
        renderCanvas();
      }
    }
  }
};

// 监听可见数据变化，重新渲染
watch(
  [startIndex, scrollTop, () => props.data.length],
  () => {
    renderCanvas();
  }
);

// 组件挂载后初始化
onMounted(() => {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  renderCanvas();
});

// 组件卸载前清理
onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas);
});
</script>

<style scoped>
.canvas-virtual-list {
  width: 100%;
}

.placeholder {
  width: 100%;
}

.canvas-element {
  /* 样式由JS动态设置 */
}
</style>