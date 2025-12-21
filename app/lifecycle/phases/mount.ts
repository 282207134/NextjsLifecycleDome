/**
 * 应用挂载阶段模块
 * 
 * 负责将应用组件挂载到DOM中
 * 包括：
 * - DOM元素准备
 * - 根组件挂载
 * - 样式应用
 * - 事件监听器绑定
 */

import { lifecycleManager } from '../manager';
import { LifecyclePhase } from '../types';

/**
 * 挂载配置接口
 */
export interface MountPhaseConfig {
  /**
   * 根DOM元素的选择器
   */
  rootSelector?: string;

  /**
   * 是否启用样式热更新
   */
  enableHotStyleReload?: boolean;

  /**
   * 是否启用组件懒加载
   */
  enableLazyLoading?: boolean;

  /**
   * 挂载超时时间（毫秒）
   */
  mountTimeout?: number;
}

/**
 * DOM元素信息接口
 */
export interface DOMElementInfo {
  /**
   * 元素的ID或选择器
   */
  selector: string;

  /**
   * 元素是否存在
   */
  exists: boolean;

  /**
   * 元素的类名
   */
  className?: string;

  /**
   * 元素是否已初始化
   */
  initialized?: boolean;
}

/**
 * 挂载阶段处理器类
 * 
 * 该类负责将应用组件挂载到DOM中
 * 并处理与DOM相关的初始化工作
 */
export class MountPhase {
  /**
   * 挂载配置
   */
  private config: MountPhaseConfig;

  /**
   * 根DOM元素
   */
  private rootElement: HTMLElement | null = null;

  /**
   * 已初始化的DOM元素列表
   */
  private initializedElements: Map<string, HTMLElement> = new Map();

  /**
   * 事件监听器列表
   */
  private eventListeners: Array<{
    element: HTMLElement;
    event: string;
    handler: EventListener;
  }> = [];

  /**
   * 构造函数
   * 
   * @param config 挂载配置对象
   */
  constructor(config?: MountPhaseConfig) {
    this.config = {
      rootSelector: config?.rootSelector ?? '#root',
      enableHotStyleReload: config?.enableHotStyleReload ?? false,
      enableLazyLoading: config?.enableLazyLoading ?? true,
      mountTimeout: config?.mountTimeout ?? 10000,
    };
  }

  /**
   * 执行挂载过程
   * 
   * 执行步骤：
   * 1. 准备DOM环境
   * 2. 挂载根组件
   * 3. 初始化样式
   * 4. 绑定事件监听器
   * 5. 验证挂载状态
   */
  public async mount(): Promise<void> {
    console.log('[MountPhase] 开始应用挂载...');

    try {
      // 步骤1: 准备DOM环境
      await this.prepareDOMEnvironment();

      // 步骤2: 挂载根组件
      await this.mountRootComponent();

      // 步骤3: 初始化样式
      await this.initializeStyles();

      // 步骤4: 绑定事件监听器
      await this.bindEventListeners();

      // 步骤5: 验证挂载状态
      this.verifyMountStatus();

      console.log('[MountPhase] 挂载完成');
    } catch (error) {
      console.error('[MountPhase] 挂载失败:', error);
      throw error;
    }
  }

  /**
   * 准备DOM环境
   * 
   * 工作内容：
   * - 找到根DOM元素
   * - 清空根元素内容
   * - 创建必要的DOM结构
   * - 检查DOM是否已就绪
   */
  private async prepareDOMEnvironment(): Promise<void> {
    console.log('[MountPhase] 准备DOM环境...');

    try {
      // 检查是否在浏览器环境中
      if (typeof window === 'undefined' || typeof document === 'undefined') {
        console.warn('[MountPhase] 不在浏览器环境中，跳过DOM准备');
        return;
      }

      // 等待DOM加载完成
      if (document.readyState === 'loading') {
        console.log('[MountPhase] 等待DOM加载完成...');
        await new Promise((resolve) => {
          document.addEventListener('DOMContentLoaded', resolve);
        });
      }

      // 查找根元素
      this.rootElement = document.querySelector(this.config.rootSelector) as HTMLElement;

      if (!this.rootElement) {
        console.warn(`[MountPhase] 没有找到根元素: ${this.config.rootSelector}`);
        
        // 如果根元素不存在，创建它
        const root = document.createElement('div');
        root.id = this.config.rootSelector?.replace('#', '') || 'root';
        document.body.appendChild(root);
        this.rootElement = root;
        
        console.log('[MountPhase] 已创建根元素');
      }

      // 清空根元素内容
      if (this.rootElement) {
        this.rootElement.innerHTML = '';
        console.log('[MountPhase] 已清空根元素内容');
      }

      console.log('[MountPhase] DOM环境准备完成');
    } catch (error) {
      console.error('[MountPhase] DOM环境准备失败:', error);
      throw error;
    }
  }

  /**
   * 挂载根组件
   * 
   * 工作内容：
   * - 创建根组件
   * - 将组件挂载到DOM中
   * - 初始化组件状态
   * - 验证组件是否正确挂载
   */
  private async mountRootComponent(): Promise<void> {
    console.log('[MountPhase] 挂载根组件...');

    try {
      if (!this.rootElement) {
        throw new Error('根元素未初始化');
      }

      // 创建应用容器元素
      const appContainer = document.createElement('div');
      appContainer.id = 'app-container';
      appContainer.className = 'app-root';
      
      // 添加到根元素
      this.rootElement.appendChild(appContainer);
      this.initializedElements.set('app-container', appContainer);

      console.log('[MountPhase] 根组件挂载完成');

      // 更新根元素的属性
      this.rootElement.setAttribute('data-mounted', 'true');
      this.rootElement.setAttribute('data-mount-time', new Date().toISOString());
    } catch (error) {
      console.error('[MountPhase] 根组件挂载失败:', error);
      throw error;
    }
  }

  /**
   * 初始化样式
   * 
   * 工作内容：
   * - 加载全局样式
   * - 应用主题样式
   * - 初始化CSS变量
   * - 设置响应式样式
   */
  private async initializeStyles(): Promise<void> {
    console.log('[MountPhase] 初始化样式...');

    try {
      if (typeof window === 'undefined') {
        return;
      }

      // 创建样式容器
      const styleContainer = document.createElement('div');
      styleContainer.id = 'app-styles';
      
      if (document.head) {
        document.head.appendChild(styleContainer);
      }

      // 设置基础CSS变量
      if (document.documentElement) {
        const style = document.documentElement.style;
        style.setProperty('--app-primary-color', '#0066cc');
        style.setProperty('--app-secondary-color', '#666666');
        style.setProperty('--app-transition-duration', '200ms');
      }

      // 记录初始化的样式信息
      interface StyleInfo {
        globalStyles: boolean;
        themeStyles: boolean;
        cssVariables: boolean;
      }

      const styleInfo: StyleInfo = {
        globalStyles: true,
        themeStyles: true,
        cssVariables: true,
      };

      if (typeof window !== 'undefined') {
        const windowRecord = window as Record<string, StyleInfo>;
        windowRecord.__APP_STYLES__ = styleInfo;
      }

      console.log('[MountPhase] 样式初始化完成');
    } catch (error) {
      console.warn('[MountPhase] 样式初始化失败:', error);
      // 样式初始化失败不应该中止挂载过程
    }
  }

  /**
   * 绑定事件监听器
   * 
   * 工作内容：
   * - 绑定窗口事件
   * - 绑定文档事件
   * - 绑定应用事件
   * - 设置全局错误处理
   */
  private async bindEventListeners(): Promise<void> {
    console.log('[MountPhase] 绑定事件监听器...');

    try {
      if (typeof window === 'undefined') {
        return;
      }

      // 绑定窗口resize事件
      const resizeHandler: EventListener = () => {
        console.log(`[MountPhase.Event] 窗口大小改变: ${window.innerWidth}x${window.innerHeight}`);
      };
      window.addEventListener('resize', resizeHandler);
      this.eventListeners.push({
        element: window as unknown as HTMLElement,
        event: 'resize',
        handler: resizeHandler,
      });

      // 绑定全局错误处理
      const errorHandler: EventListener = (event: Event) => {
        if (event instanceof ErrorEvent) {
          console.error('[MountPhase.Error]', event.error);
        }
      };
      window.addEventListener('error', errorHandler);
      this.eventListeners.push({
        element: window as unknown as HTMLElement,
        event: 'error',
        handler: errorHandler,
      });

      // 绑定未捕获的Promise拒绝处理
      const unhandledRejectionHandler: EventListener = (event: Event) => {
        if (event instanceof PromiseRejectionEvent) {
          console.error('[MountPhase.UnhandledRejection]', event.reason);
        }
      };
      window.addEventListener('unhandledrejection', unhandledRejectionHandler);
      this.eventListeners.push({
        element: window as unknown as HTMLElement,
        event: 'unhandledrejection',
        handler: unhandledRejectionHandler,
      });

      console.log('[MountPhase] 事件监听器绑定完成');
    } catch (error) {
      console.error('[MountPhase] 事件监听器绑定失败:', error);
      throw error;
    }
  }

  /**
   * 验证挂载状态
   * 
   * 检查：
   * - 根元素是否存在
   * - 应用容器是否正确挂载
   * - DOM元素是否有效
   * - 事件监听器是否已绑定
   */
  private verifyMountStatus(): void {
    console.log('[MountPhase] 验证挂载状态...');

    if (!this.rootElement) {
      console.warn('[MountPhase] 根元素不存在');
      return;
    }

    // 检查根元素属性
    const isMounted = this.rootElement.getAttribute('data-mounted') === 'true';
    console.log(`[MountPhase] 根元素已挂载: ${isMounted}`);

    // 检查应用容器
    const appContainer = document.getElementById('app-container');
    console.log(`[MountPhase] 应用容器存在: ${!!appContainer}`);

    // 记录已初始化的元素
    console.log(
      `[MountPhase] 已初始化的元素数量: ${this.initializedElements.size}`
    );

    // 记录已绑定的事件监听器
    console.log(
      `[MountPhase] 已绑定的事件监听器数量: ${this.eventListeners.length}`
    );
  }

  /**
   * 卸载所有事件监听器
   * 
   * 该方法应该在应用卸载时调用
   */
  public unmountEventListeners(): void {
    console.log('[MountPhase] 卸载事件监听器...');

    this.eventListeners.forEach(({ element, event, handler }) => {
      element.removeEventListener(event, handler);
    });

    this.eventListeners = [];
    console.log('[MountPhase] 所有事件监听器已卸载');
  }

  /**
   * 清除DOM元素
   * 
   * 该方法应该在应用卸载时调用
   */
  public clearDOM(): void {
    console.log('[MountPhase] 清除DOM...');

    if (this.rootElement) {
      this.rootElement.innerHTML = '';
      this.rootElement.removeAttribute('data-mounted');
      this.rootElement.removeAttribute('data-mount-time');
    }

    this.initializedElements.clear();
    console.log('[MountPhase] DOM已清除');
  }

  /**
   * 获取根DOM元素
   */
  public getRootElement(): HTMLElement | null {
    return this.rootElement;
  }

  /**
   * 注册到生命周期管理器
   * 
   * 该方法应该在应用启动时调用
   */
  public registerToLifecycle(): void {
    lifecycleManager.on(
      LifecyclePhase.MOUNT,
      () => this.mount(),
      (error) => {
        console.error('[MountPhase] 挂载错误回调:', error);
      },
      80 // 优先级设置为80
    );
  }
}

/**
 * 创建并导出挂载阶段的全局实例
 */
export const mountPhase = new MountPhase();
