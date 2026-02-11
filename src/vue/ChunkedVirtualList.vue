<template>
  <div
    ref="containerRef"
    class="chunked-virtual-list"
    :style="containerStyle"
    @scroll="handleScroll"
  >
    <div
      class="items-container"
      :style="{ height: totalHeight + 'px' }"
    >
      <div
        v-for="chunkIndex in visibleChunks"
        :key="chunkIndex"
        class="chunk-element"
        :style="{
          position: 'absolute',
          top: `${chunkIndex * chunkSize * itemHeight}px`,
          width: '100%',
          height: `${Math.min(chunkSize, data.length - chunkIndex * chunkSize) * itemHeight}px`
        }"
      >
        <div
          v-for="(item, index) in getChunkData(chunkIndex)"
          :key="chunkIndex * chunkSize + index"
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
import { ref, computed } from 'vue';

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
  chunkSize: {
    type: Number,
    default: 100
  }
});

const containerRef = ref(null);
const visibleChunks = ref(new Set());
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

const chunkSize = computed(() => props.chunkSize);

const handleScroll = () => {
  const now = Date.now();
  if (now - lastScrollTime >= 16) {
    lastScrollTime = now;
    if (containerRef.value) {
      const scrollTop = containerRef.value.scrollTop;
      const startItem = Math.max(0, Math.floor(scrollTop / props.itemHeight) - 50);
      const endItem = Math.min(props.data.length, startItem + props.visibleCount + 100);
      
      const newChunks = new Set();
      for (let i = startItem; i < endItem; i += props.chunkSize) {
        newChunks.add(Math.floor(i / props.chunkSize));
      }
      
      visibleChunks.value = newChunks;
    }
  }
};

const getChunkData = (chunkIndex) => {
  const start = chunkIndex * props.chunkSize;
  const end = Math.min(props.data.length, start + props.chunkSize);
  return props.data.slice(start, end);
};

const handleMouseEnter = (event) => {
  event.currentTarget.style.backgroundColor = '#f0f0f0';
};

const handleMouseLeave = (event) => {
  event.currentTarget.style.backgroundColor = '#fff';
};
</script>

<style scoped>
.chunked-virtual-list {
  width: 100%;
}

.items-container {
  position: relative;
  width: 100%;
}

.chunk-element {
  position: absolute;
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