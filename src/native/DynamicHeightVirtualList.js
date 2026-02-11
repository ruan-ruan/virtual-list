class DynamicHeightVirtualList {
  constructor(container, options) {
    this.container = container;
    this.options = {
      estimateHeight: 50, // 估计高度
      visibleCount: 10,
      buffer: 5,
      ...options
    };
    this.data = [];
    this.startIndex = 0;
    this.heights = new Map(); // 缓存每个item的实际高度
    this.container.style.overflow = 'auto';
    this.container.style.position = 'relative';
    this.container.style.height = `${this.options.visibleCount * this.options.estimateHeight}px`;
    this.container.style.border = '1px solid #ccc';
    this.container.style.borderRadius = '4px';
    this.container.style.backgroundColor = '#fff';
    
    this.renderedItems = [];
    this.itemsContainer = document.createElement('div');
    this.itemsContainer.style.position = 'relative';
    this.itemsContainer.style.width = '100%';
    
    this.placeholderElement = document.createElement('div');
    this.placeholderElement.style.width = '100%';
    
    this.container.appendChild(this.placeholderElement);
    this.container.appendChild(this.itemsContainer);
    
    // 添加节流处理的滚动事件
    this.handleScroll = this.throttle(this.handleScroll.bind(this), 16);
    this.container.addEventListener('scroll', this.handleScroll);
  }
  
  // 节流函数
  throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        return func.apply(this, args);
      }
    };
  }
  
  setData(data) {
    this.data = data;
    this.heights = new Map(); // 重置高度缓存
    this.updatePlaceholderHeight();
    this.render();
  }
  
  // 更新占位符高度
  updatePlaceholderHeight() {
    const totalHeight = this.calculateTotalHeight();
    this.placeholderElement.style.height = `${totalHeight}px`;
  }
  
  // 计算总高度
  calculateTotalHeight() {
    let height = 0;
    for (let i = 0; i < this.data.length; i++) {
      height += this.heights.get(i) || this.options.estimateHeight;
    }
    return height;
  }
  
  // 计算指定索引的偏移量
  calculateOffset(index) {
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += this.heights.get(i) || this.options.estimateHeight;
    }
    return offset;
  }
  
  // 二分查找找到当前滚动位置对应的索引
  findIndexByScrollTop(scrollTop) {
    let low = 0, high = this.data.length - 1;
    let currentIndex = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const midOffset = this.calculateOffset(mid);
      if (midOffset <= scrollTop) {
        currentIndex = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return currentIndex;
  }
  
  handleScroll() {
    const scrollTop = this.container.scrollTop;
    const currentIndex = this.findIndexByScrollTop(scrollTop);
    const newStartIndex = Math.max(0, currentIndex - this.options.buffer);
    
    if (newStartIndex !== this.startIndex) {
      this.startIndex = newStartIndex;
      // 使用requestAnimationFrame优化渲染
      requestAnimationFrame(() => this.render());
    }
  }
  
  render() {
    // 计算可见区域的结束索引
    const endIndex = Math.min(this.data.length, this.startIndex + this.options.visibleCount + this.options.buffer * 2);
    
    // 清空已渲染的元素
    while (this.renderedItems.length > 0) {
      const item = this.renderedItems.pop();
      this.itemsContainer.removeChild(item);
    }
    
    // 计算可见容器的偏移量
    const offsetY = this.calculateOffset(this.startIndex);
    this.itemsContainer.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    
    // 渲染可见区域的元素
    for (let i = this.startIndex; i < endIndex; i++) {
      const item = this.createItem(i);
      item.style.minHeight = `${this.options.estimateHeight}px`;
      item.style.width = '100%';
      item.style.boxSizing = 'border-box';
      item.style.borderBottom = '1px solid #eee';
      item.style.padding = '15px';
      item.style.fontSize = '14px';
      item.style.color = '#333';
      item.style.transition = 'background-color 0.2s ease';
      item.style.cursor = 'pointer';
      
      // 添加悬停效果
      item.addEventListener('mouseenter', () => {
        item.style.backgroundColor = '#f0f0f0';
      });
      
      item.addEventListener('mouseleave', () => {
        item.style.backgroundColor = '#fff';
      });
      
      // 测量实际高度并更新缓存
      const measureHeight = () => {
        const actualHeight = item.offsetHeight;
        if (actualHeight !== this.heights.get(i)) {
          this.heights.set(i, actualHeight);
          // 更新总高度
          this.updatePlaceholderHeight();
        }
      };
      
      // 延迟测量，确保DOM已经渲染
      setTimeout(measureHeight, 0);
      
      this.itemsContainer.appendChild(item);
      this.renderedItems.push(item);
    }
  }
  
  createItem(index) {
    const item = document.createElement('div');
    item.textContent = this.data[index];
    return item;
  }
  
  destroy() {
    this.container.removeEventListener('scroll', this.handleScroll);
    while (this.renderedItems.length > 0) {
      const item = this.renderedItems.pop();
      if (item.parentNode) {
        item.parentNode.removeChild(item);
      }
    }
  }
}