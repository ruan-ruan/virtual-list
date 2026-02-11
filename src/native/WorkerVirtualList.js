class WorkerVirtualList {
  constructor(container, options) {
    this.container = container;
    this.options = {
      itemHeight: 50,
      visibleCount: 10,
      buffer: 5,
      workerPath: './src/native/worker.js', // Web Worker文件路径
      ...options
    };
    this.data = [];
    this.startIndex = 0;
    this.visibleData = [];
    this.container.style.overflow = 'auto';
    this.container.style.position = 'relative';
    this.container.style.height = `${this.options.visibleCount * this.options.itemHeight}px`;
    this.container.style.border = '1px solid #ccc';
    this.container.style.borderRadius = '4px';
    this.container.style.backgroundColor = '#fff';
    
    this.renderedItems = [];
    this.itemsContainer = document.createElement('div');
    this.itemsContainer.style.position = 'absolute';
    this.itemsContainer.style.top = '0';
    this.itemsContainer.style.left = '0';
    this.itemsContainer.style.width = '100%';
    
    this.visibleContainer = document.createElement('div');
    this.visibleContainer.style.width = '100%';
    
    this.itemsContainer.appendChild(this.visibleContainer);
    this.container.appendChild(this.itemsContainer);
    
    // 初始化Web Worker
    this.initWorker();
    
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
  
  // 初始化Web Worker
  initWorker() {
    try {
      this.worker = new Worker(this.options.workerPath);
      this.worker.onmessage = (e) => {
        const { startIndex, visibleData } = e.data;
        this.startIndex = startIndex;
        this.visibleData = visibleData;
        // 使用requestAnimationFrame优化渲染
        requestAnimationFrame(() => this.render());
      };
      
      this.worker.onerror = (error) => {
        console.error('Web Worker error:', error);
      };
    } catch (error) {
      console.error('Failed to initialize Web Worker:', error);
      // 降级到主线程计算
      this.useFallback();
    }
  }
  
  // 降级到主线程计算
  useFallback() {
    console.warn('Web Worker not supported, falling back to main thread calculation');
    this.worker = null;
  }
  
  setData(data) {
    this.data = data;
    this.updateTotalHeight();
    this.render();
  }
  
  updateTotalHeight() {
    this.itemsContainer.style.height = `${this.data.length * this.options.itemHeight}px`;
  }
  
  handleScroll() {
    const scrollTop = this.container.scrollTop;
    
    if (this.worker) {
      // 使用Web Worker计算
      this.worker.postMessage({
        action: 'calculateVisible',
        payload: {
          data: this.data,
          scrollTop,
          itemHeight: this.options.itemHeight,
          buffer: this.options.buffer,
          visibleCount: this.options.visibleCount
        }
      });
    } else {
      // 降级到主线程计算
      const startIndex = Math.max(0, Math.floor(scrollTop / this.options.itemHeight) - this.options.buffer);
      if (startIndex !== this.startIndex) {
        this.startIndex = startIndex;
        this.visibleData = this.data.slice(
          startIndex,
          Math.min(this.data.length, startIndex + this.options.visibleCount + this.options.buffer * 2)
        );
        requestAnimationFrame(() => this.render());
      }
    }
  }
  
  render() {
    // 清空已渲染的元素
    while (this.renderedItems.length > 0) {
      const item = this.renderedItems.pop();
      this.visibleContainer.removeChild(item);
    }
    
    // 计算偏移量
    const offsetY = this.startIndex * this.options.itemHeight;
    this.visibleContainer.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    
    // 渲染可见数据
    this.visibleData.forEach((item, index) => {
      const itemElement = this.createItemElement(item, index);
      this.visibleContainer.appendChild(itemElement);
      this.renderedItems.push(itemElement);
    });
  }
  
  createItemElement(item, index) {
    const itemElement = document.createElement('div');
    itemElement.textContent = item;
    itemElement.style.height = `${this.options.itemHeight}px`;
    itemElement.style.width = '100%';
    itemElement.style.boxSizing = 'border-box';
    itemElement.style.borderBottom = '1px solid #eee';
    itemElement.style.padding = '15px';
    itemElement.style.fontSize = '14px';
    itemElement.style.color = '#333';
    itemElement.style.transition = 'background-color 0.2s ease';
    itemElement.style.cursor = 'pointer';
    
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
    if (this.worker) {
      this.worker.terminate();
    }
    while (this.renderedItems.length > 0) {
      const item = this.renderedItems.pop();
      if (item.parentNode) {
        item.parentNode.removeChild(item);
      }
    }
  }
}