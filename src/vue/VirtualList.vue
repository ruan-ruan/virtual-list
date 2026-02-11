<template>
  <div
    ref="containerRef"
    class="virtual-list-container"
    :style="containerStyle"
    @scroll="handleScroll"
  >
    <div
      class="virtual-list-content"
      :style="{ height: totalHeight + 'px' }"
    >
      <div
        class="virtual-list-visible"
        :style="{ transform: `translateY(${offsetY}px)` }"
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
  }
});

const containerRef = ref(null);
const startIndex = ref(0);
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

const endIndex = computed(() => {
  return Math.min(props.data.length, startIndex.value + props.visibleCount + props.buffer * 2);
});

const visibleData = computed(() => {
  return props.data.slice(startIndex.value, endIndex.value);
});

const offsetY = computed(() => {
  return startIndex.value * props.itemHeight;
});

const handleScroll = () => {
  const now = Date.now();
  if (now - lastScrollTime >= 16) {
    lastScrollTime = now;
    if (containerRef.value) {
      const scrollTop = containerRef.value.scrollTop;
      const newStartIndex = Math.max(0, Math.floor(scrollTop / props.itemHeight) - props.buffer);
      startIndex.value = newStartIndex;
    }
  }
};

const handleMouseEnter = (event) => {
  event.currentTarget.style.backgroundColor = '#f0f0f0';
};

const handleMouseLeave = (event) => {
  event.currentTarget.style.backgroundColor = '#fff';
};
</script>

<style scoped>
.virtual-list-item {
  padding: 15px;
  border-bottom: 1px solid #eee;
  box-sizing: border-box;
  font-size: 14px;
  color: #333;
  transition: background-color 0.2s ease;
  cursor: pointer;
}
</style>