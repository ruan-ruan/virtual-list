class ChunkedVirtualList {
  constructor(container, options) {
    this.container = container;
    this.options = {
      itemHeight: 50,
      visibleCount: 10,
      buffer: 5,
      chunkSize: 100, // 每段大小
      ...options
    };
    this.data = [];
    this.visibleChunks = new Set();
    this.startIndex = 0;
    this.container.style.overflow = 'auto';
    this.container.style.position = 'relative';
    this.container.style.height = `${this.options.visibleCount * this.options.itemHeight}px`;
    this.container.style.border = '1px solid #ccc';
    this.container.style.borderRadius = '4px';
    this.container.style.backgroundColor = '#fff';
    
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
    this.updatePlaceholderHeight();
    this.render();
  }
  
  updatePlaceholderHeight() {
    const totalHeight = this.data.length * this.options.itemHeight;
    this.placeholderElement.style.height = `${totalHeight}px`;
  }
  
  handleScroll() {
    const scrollTop = this.container.scrollTop;
    const startItem = Math.max(0, Math.floor(scrollTop / this.options.itemHeight) - 50);
    const endItem = Math.min(this.data.length, startItem + this.options.visibleCount + 100);
    
    // 计算需要显示的段
    const newChunks = new Set();
    for (let i = startItem; i < endItem; i += this.options.chunkSize) {
      newChunks.add(Math.floor(i / this.options.chunkSize));
    }
    
    if (!this.setsEqual(newChunks, this.visibleChunks)) {
      this.visibleChunks = newChunks;
      // 使用requestAnimationFrame优化渲染
      requestAnimationFrame(() => this.render());
    }
  }
  
  // 比较两个Set是否相等
  setsEqual(a, b) {
    if (a.size !== b.size) return false;
    for (let item of a) {
      if (!b.has(item)) return false;
    }
    return true;
  }
  
  render() {
    // 清空容器
    this.itemsContainer.innerHTML = '';
    
    // 渲染可见段
    this.visibleChunks.forEach(chunkIndex => {
      const start = chunkIndex * this.options.chunkSize;
      const end = Math.min(this.data.length, start + this.options.chunkSize);
      const chunkData = this.data.slice(start, end);
      
      const chunkElement = this.createChunkElement(start, end, chunkData);
      this.itemsContainer.appendChild(chunkElement);
    });
  }
  
  createChunkElement(start, end, chunkData) {
    const chunkElement = document.createElement('div');
    chunkElement.style.position = 'absolute';
    chunkElement.style.top = `${start * this.options.itemHeight}px`;
    chunkElement.style.width = '100%';
    chunkElement.style.height = `${(end - start) * this.options.itemHeight}px`;
    
    chunkData.forEach((item, index) => {
      const itemElement = this.createItemElement(start + index, item);
      chunkElement.appendChild(itemElement);
    });
    
    return chunkElement;
  }
  
  createItemElement(index, item) {
    const itemElement = document.createElement('div');
    itemElement.style.height = `${this.options.itemHeight}px`;
    itemElement.style.padding = '15px';
    itemElement.style.borderBottom = '1px solid #eee';
    itemElement.style.boxSizing = 'border-box';
    itemElement.style.fontSize = '14px';
    itemElement.style.color = '#333';
    itemElement.style.transition = 'background-color 0.2s ease';
    itemElement.style.cursor = 'pointer';
    itemElement.textContent = item;
    
    // 添加悬停效果
    itemElement.addEventListener('mouseenter', () => {
      itemElement.style.backgroundColor = '#f0f0f0';
    });
    
    itemElement.addEventListener('mouseleave', () => {
      itemElement.style.backgroundColor = '#fff';
    });
    
    return itemElement;
  }
  
  destroy() {
    this.container.removeEventListener('scroll', this.handleScroll);
    this.itemsContainer.innerHTML = '';
  }
}