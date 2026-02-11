class IntersectionVirtualList {
  constructor(container, options) {
    this.container = container;
    this.options = {
      itemHeight: 50,
      visibleCount: 10,
      buffer: 5,
      ...options
    };
    this.data = [];
    this.visibleItems = new Set();
    this.observer = null;
    this.itemsContainer = null;
    this.placeholderElement = null;
    
    this.init();
  }
  
  init() {
    this.container.style.overflow = 'auto';
    this.container.style.position = 'relative';
    this.container.style.height = `${this.options.visibleCount * this.options.itemHeight}px`;
    this.container.style.border = '1px solid #ccc';
    this.container.style.borderRadius = '4px';
    this.container.style.backgroundColor = '#fff';
    
    // 创建容器
    this.itemsContainer = document.createElement('div');
    this.itemsContainer.style.position = 'relative';
    this.itemsContainer.style.width = '100%';
    
    // 创建占位符元素，撑开高度
    this.placeholderElement = document.createElement('div');
    this.placeholderElement.style.width = '100%';
    
    this.container.appendChild(this.placeholderElement);
    this.container.appendChild(this.itemsContainer);
    
    // 初始化 Intersection Observer
    this.initObserver();
  }
  
  initObserver() {
    // 计算根边距（缓冲区）
    const bufferHeight = this.options.buffer * this.options.itemHeight;
    const rootMargin = `${bufferHeight}px 0px ${bufferHeight}px 0px`;
    
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = parseInt(entry.target.dataset.index);
          if (entry.isIntersecting) {
            this.visibleItems.add(index);
            this.renderItem(index);
          } else {
            this.visibleItems.delete(index);
            this.removeItem(index);
          }
        });
      },
      {
        root: this.container,
        rootMargin: rootMargin,
        threshold: 0.1
      }
    );
  }
  
  setData(data) {
    this.data = data;
    this.updatePlaceholderHeight();
    this.createObserverTargets();
  }
  
  updatePlaceholderHeight() {
    const totalHeight = this.data.length * this.options.itemHeight;
    this.placeholderElement.style.height = `${totalHeight}px`;
  }
  
  createObserverTargets() {
    // 清除现有目标
    if (this.observer) {
      this.observer.disconnect();
    }
    
    // 清空容器
    this.itemsContainer.innerHTML = '';
    this.visibleItems.clear();
    
    // 创建观察目标元素（占位符）
    this.data.forEach((_, index) => {
      const targetElement = document.createElement('div');
      targetElement.dataset.index = index;
      targetElement.style.position = 'absolute';
      targetElement.style.top = `${index * this.options.itemHeight}px`;
      targetElement.style.height = `${this.options.itemHeight}px`;
      targetElement.style.width = '100%';
      targetElement.style.opacity = '0'; // 隐藏目标元素
      
      this.itemsContainer.appendChild(targetElement);
      this.observer.observe(targetElement);
    });
  }
  
  renderItem(index) {
    // 检查元素是否已存在
    let itemElement = this.itemsContainer.querySelector(`[data-rendered-index="${index}"]`);
    if (!itemElement) {
      itemElement = document.createElement('div');
      itemElement.dataset.renderedIndex = index;
      itemElement.style.position = 'absolute';
      itemElement.style.top = `${index * this.options.itemHeight}px`;
      itemElement.style.height = `${this.options.itemHeight}px`;
      itemElement.style.width = '100%';
      itemElement.style.boxSizing = 'border-box';
      itemElement.style.borderBottom = '1px solid #eee';
      itemElement.style.padding = '15px';
      itemElement.style.fontSize = '14px';
      itemElement.style.color = '#333';
      itemElement.style.transition = 'background-color 0.2s ease';
      itemElement.style.cursor = 'pointer';
      itemElement.style.backgroundColor = '#fff';
      
      // 添加悬停效果
      itemElement.addEventListener('mouseenter', () => {
        itemElement.style.backgroundColor = '#f0f0f0';
      });
      
      itemElement.addEventListener('mouseleave', () => {
        itemElement.style.backgroundColor = '#fff';
      });
      
      this.itemsContainer.appendChild(itemElement);
    }
    
    // 更新内容
    itemElement.textContent = this.data[index];
  }
  
  removeItem(index) {
    const itemElement = this.itemsContainer.querySelector(`[data-rendered-index="${index}"]`);
    if (itemElement) {
      this.itemsContainer.removeChild(itemElement);
    }
  }
  
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}