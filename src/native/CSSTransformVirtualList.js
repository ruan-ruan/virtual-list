class CSSTransformVirtualList {
  constructor(container, options) {
    this.container = container;
    this.options = {
      itemHeight: 50,
      visibleCount: 10,
      buffer: 5,
      ...options
    };
    this.data = [];
    this.startIndex = 0;
    this.endIndex = 0;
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
    this.visibleContainer.style.willChange = 'transform'; // 告诉浏览器将要变换，提前优化
    
    this.itemsContainer.appendChild(this.visibleContainer);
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
    this.updateTotalHeight();
    this.render();
  }
  
  updateTotalHeight() {
    this.itemsContainer.style.height = `${this.data.length * this.options.itemHeight}px`;
  }
  
  handleScroll() {
    const scrollTop = this.container.scrollTop;
    const startIndex = Math.max(0, Math.floor(scrollTop / this.options.itemHeight) - this.options.buffer);
    
    if (startIndex !== this.startIndex) {
      this.startIndex = startIndex;
      // 使用requestAnimationFrame优化渲染
      requestAnimationFrame(() => this.render());
    }
  }
  
  render() {
    this.endIndex = Math.min(this.data.length, this.startIndex + this.options.visibleCount + this.options.buffer * 2);
    
    // 清空已渲染的元素
    while (this.renderedItems.length > 0) {
      const item = this.renderedItems.pop();
      this.visibleContainer.removeChild(item);
    }
    
    // 计算偏移量，使用translate3d触发GPU加速
    const offsetY = this.startIndex * this.options.itemHeight;
    this.visibleContainer.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    
    // 渲染可见区域的元素
    for (let i = this.startIndex; i < this.endIndex; i++) {
      const item = this.createItem(i);
      item.style.height = `${this.options.itemHeight}px`;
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
      
      this.visibleContainer.appendChild(item);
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