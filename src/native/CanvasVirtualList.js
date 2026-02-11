class CanvasVirtualList {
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
    this.container.style.overflow = 'auto';
    this.container.style.position = 'relative';
    this.container.style.height = `${this.options.visibleCount * this.options.itemHeight}px`;
    this.container.style.border = '1px solid #ccc';
    this.container.style.borderRadius = '4px';
    this.container.style.backgroundColor = '#fff';
    
    // 创建Canvas元素
    this.canvas = document.createElement('canvas');
    this.canvas.style.position = 'absolute';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.pointerEvents = 'none'; // 让Canvas不阻止滚动
    
    // 创建占位符元素，撑开高度
    this.placeholderElement = document.createElement('div');
    this.placeholderElement.style.width = '100%';
    
    this.container.appendChild(this.placeholderElement);
    this.container.appendChild(this.canvas);
    
    // 获取Canvas上下文
    this.ctx = this.canvas.getContext('2d');
    
    // 调整Canvas大小
    this.resizeCanvas();
    
    // 添加事件监听器
    this.handleScroll = this.throttle(this.handleScroll.bind(this), 16);
    this.container.addEventListener('scroll', this.handleScroll);
    window.addEventListener('resize', this.resizeCanvas.bind(this));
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
  
  // 调整Canvas大小
  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    this.render();
  }
  
  setData(data) {
    this.data = data;
    this.updatePlaceholderHeight();
    this.render();
  }
  
  // 更新占位符高度
  updatePlaceholderHeight() {
    const totalHeight = this.data.length * this.options.itemHeight;
    this.placeholderElement.style.height = `${totalHeight}px`;
  }
  
  handleScroll() {
    const scrollTop = this.container.scrollTop;
    const newStartIndex = Math.max(0, Math.floor(scrollTop / this.options.itemHeight) - this.options.buffer);
    
    if (newStartIndex !== this.startIndex) {
      this.startIndex = newStartIndex;
      // 使用requestAnimationFrame优化渲染
      requestAnimationFrame(() => this.render());
    }
  }
  
  render() {
    const canvasHeight = this.canvas.height;
    const canvasWidth = this.canvas.width;
    
    // 清空画布
    this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // 计算可见区域的结束索引
    const endIndex = Math.min(this.data.length, this.startIndex + this.options.visibleCount + this.options.buffer * 2);
    
    // 计算滚动偏移量
    const scrollTop = this.container.scrollTop;
    const offsetY = scrollTop % this.options.itemHeight;
    
    // 绘制可见项
    for (let i = this.startIndex; i < endIndex; i++) {
      const itemY = (i - this.startIndex) * this.options.itemHeight - offsetY;
      
      // 跳过画布外的项
      if (itemY > canvasHeight) break;
      if (itemY + this.options.itemHeight < 0) continue;
      
      // 绘制背景
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(0, itemY, canvasWidth, this.options.itemHeight);
      
      // 绘制边框
      this.ctx.strokeStyle = '#eee';
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(0, itemY + this.options.itemHeight);
      this.ctx.lineTo(canvasWidth, itemY + this.options.itemHeight);
      this.ctx.stroke();
      
      // 绘制文本
      this.ctx.fillStyle = '#333';
      this.ctx.font = '14px Arial';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(
        this.data[i],
        15,
        itemY + this.options.itemHeight / 2
      );
    }
  }
  
  destroy() {
    this.container.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.resizeCanvas.bind(this));
    if (this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    if (this.placeholderElement.parentNode) {
      this.placeholderElement.parentNode.removeChild(this.placeholderElement);
    }
  }
}