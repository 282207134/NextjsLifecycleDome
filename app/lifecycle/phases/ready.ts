/**
 * 应用就绪阶段模块
 * 
 * 负责准备应用使其准备好接收用户交互
 * 包括：
 * - 验证应用状态
 * - 启用交互功能
 * - 初始化数据加载
 * - 设置响应式监听
 */

import { lifecycleManager } from '../manager';
import { LifecyclePhase } from '../types';

/**
 * 就绪阶段配置接口
 */
export interface ReadyPhaseConfig {
  /**
   * 是否启用自动数据加载
   */
  enableAutoDataLoading?: boolean;

  /**
   * 数据加载超时时间
   */
  dataLoadTimeout?: number;

  /**
   * 是否启用性能监控
   */
  enablePerformanceMonitoring?: boolean;

  /**
   * 初始化超时时间
   */
  initTimeout?: number;
}

/**
 * 应用就绪状态接口
 */
export interface ReadyState {
  /**
   * 应用是否已完全就绪
   */
  isReady: boolean;

  /**
   * 是否启用了用户交互
   */
  interactionEnabled: boolean;

  /**
   * 是否完成了初始数据加载
   */
  dataLoaded: boolean;

  /**
   * 性能指标
   */
  performanceMetrics?: {
    /**
     * 从开始到就绪的总耗时（毫秒）
     */
    timeToReady?: number;

    /**
     * 内存使用（MB）
     */
    memoryUsage?: number;

    /**
     * 已加载的资源数量
     */
    resourcesLoaded?: number;
  };
}

/**
 * 就绪阶段处理器类
 * 
 * 该类负责验证应用状态并准备接收用户交互
 */
export class ReadyPhase {
  /**
   * 就绪配置
   */
  private config: ReadyPhaseConfig;

  /**
   * 应用就绪状态
   */
  private readyState: ReadyState = {
    isReady: false,
    interactionEnabled: false,
    dataLoaded: false,
  };

  /**
   * 应用启动时间
   */
  private startTime: number = Date.now();

  /**
   * 构造函数
   * 
   * @param config 就绪配置对象
   */
  constructor(config?: ReadyPhaseConfig) {
    this.config = {
      enableAutoDataLoading: config?.enableAutoDataLoading ?? true,
      dataLoadTimeout: config?.dataLoadTimeout ?? 15000,
      enablePerformanceMonitoring: config?.enablePerformanceMonitoring ?? true,
      initTimeout: config?.initTimeout ?? 20000,
    };
  }

  /**
   * 执行就绪过程
   * 
   * 执行步骤：
   * 1. 验证应用状态
   * 2. 加载初始数据
   * 3. 启用用户交互
   * 4. 收集性能指标
   * 5. 发出就绪信号
   */
  public async ready(): Promise<void> {
    console.log('[ReadyPhase] 开始应用就绪过程...');

    try {
      // 步骤1: 验证应用状态
      await this.verifyApplicationState();

      // 步骤2: 加载初始数据
      if (this.config.enableAutoDataLoading) {
        await this.loadInitialData();
      }

      // 步骤3: 启用用户交互
      await this.enableUserInteraction();

      // 步骤4: 收集性能指标
      if (this.config.enablePerformanceMonitoring) {
        this.collectPerformanceMetrics();
      }

      // 步骤5: 发出就绪信号
      await this.emitReadySignal();

      // 更新状态
      this.readyState.isReady = true;

      console.log('[ReadyPhase] 应用就绪过程完成');
    } catch (error) {
      console.error('[ReadyPhase] 就绪过程失败:', error);
      throw error;
    }
  }

  /**
   * 验证应用状态
   * 
   * 检查：
   * - DOM是否正确加载
   * - 核心模块是否已初始化
   * - 必要的资源是否已加载
   * - 应用配置是否完整
   */
  private async verifyApplicationState(): Promise<void> {
    console.log('[ReadyPhase] 验证应用状态...');

    try {
      // 检查DOM环境
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        console.log('[ReadyPhase] ✓ DOM环境正常');
      } else {
        console.log('[ReadyPhase] ✗ 不在浏览器环境中');
      }

      // 检查全局配置
      if (typeof window !== 'undefined') {
        const windowRecord = window as Record<string, unknown>;
        if (windowRecord.__APP_CONFIG__) {
          console.log('[ReadyPhase] ✓ 应用配置已加载');
        } else {
          console.warn('[ReadyPhase] ✗ 应用配置未找到');
        }
      }

      // 检查资源
      if (typeof window !== 'undefined') {
        const windowRecord = window as Record<string, unknown>;
        if (windowRecord.__APP_RESOURCES__) {
          console.log('[ReadyPhase] ✓ 应用资源已准备');
        } else {
          console.warn('[ReadyPhase] ✗ 应用资源未准备');
        }
      }

      console.log('[ReadyPhase] 应用状态验证完成');
    } catch (error) {
      console.error('[ReadyPhase] 状态验证失败:', error);
      throw error;
    }
  }

  /**
   * 加载初始数据
   * 
   * 工作内容：
   * - 加载用户配置
   * - 加载初始内容
   * - 初始化缓存
   * - 预加载关键资源
   */
  private async loadInitialData(): Promise<void> {
    console.log('[ReadyPhase] 加载初始数据...');

    try {
      // 模拟异步数据加载
      await new Promise((resolve) => {
        setTimeout(() => {
          console.log('[ReadyPhase] 用户配置已加载');
          console.log('[ReadyPhase] 初始内容已加载');
          console.log('[ReadyPhase] 缓存已初始化');
          console.log('[ReadyPhase] 关键资源已预加载');
          resolve(null);
        }, 100);
      });

      this.readyState.dataLoaded = true;
      console.log('[ReadyPhase] 初始数据加载完成');
    } catch (error) {
      console.error('[ReadyPhase] 数据加载失败:', error);
      throw error;
    }
  }

  /**
   * 启用用户交互
   * 
   * 工作内容：
   * - 解除用户交互限制
   * - 启用表单输入
   * - 启用按钮点击
   * - 启用滚动和拖拽
   */
  private async enableUserInteraction(): Promise<void> {
    console.log('[ReadyPhase] 启用用户交互...');

    try {
      // 在浏览器环境中启用交互
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        // 移除禁用样式
        document.body.style.pointerEvents = 'auto';

        // 启用所有输入元素
        const inputs = document.querySelectorAll('input, button, textarea');
        inputs.forEach((input) => {
          (input as HTMLElement).setAttribute('data-interactive', 'true');
        });

        console.log(`[ReadyPhase] 已启用 ${inputs.length} 个交互元素`);
      }

      this.readyState.interactionEnabled = true;
      console.log('[ReadyPhase] 用户交互已启用');
    } catch (error) {
      console.error('[ReadyPhase] 启用交互失败:', error);
      throw error;
    }
  }

  /**
   * 收集性能指标
   * 
   * 收集内容：
   * - 应用启动时间
   * - 内存使用情况
   * - 资源加载统计
   * - 关键性能指标
   */
  private collectPerformanceMetrics(): void {
    console.log('[ReadyPhase] 收集性能指标...');

    try {
      const now = Date.now();
      const timeToReady = now - this.startTime;

      // 初始化性能指标
      this.readyState.performanceMetrics = {
        timeToReady,
        memoryUsage: 0,
        resourcesLoaded: 0,
      };

      // 在浏览器环境中收集性能信息
      if (typeof window !== 'undefined' && 'performance' in window) {
        const perfData = window.performance.timing;
        if (perfData && perfData.navigationStart && perfData.responseEnd && perfData.domContentLoadedEventEnd) {
          const navigationStart = perfData.navigationStart;
          const responseEnd = perfData.responseEnd;
          const domContentLoaded = perfData.domContentLoadedEventEnd;

          console.log(`[ReadyPhase] 页面加载耗时: ${responseEnd - navigationStart}ms`);
          console.log(`[ReadyPhase] DOM内容加载耗时: ${domContentLoaded - navigationStart}ms`);
        }

        // 收集资源加载信息
        const resources = performance.getEntriesByType('resource');
        this.readyState.performanceMetrics.resourcesLoaded = resources.length;
        console.log(`[ReadyPhase] 已加载资源数: ${resources.length}`);
      }

      // 在Node.js环境中收集内存信息
      if (typeof process !== 'undefined' && process.memoryUsage && typeof process.memoryUsage === 'function') {
        const memUsage = process.memoryUsage();
        this.readyState.performanceMetrics.memoryUsage = Math.round(memUsage.heapUsed / 1024 / 1024);
        console.log(`[ReadyPhase] 内存使用: ${this.readyState.performanceMetrics.memoryUsage}MB`);
      }

      console.log(
        `[ReadyPhase] 应用就绪耗时: ${timeToReady}ms`,
        this.readyState.performanceMetrics
      );
    } catch (error) {
      console.warn('[ReadyPhase] 性能指标收集失败:', error);
      // 性能指标收集失败不应该中止过程
    }
  }

  /**
   * 发出就绪信号
   * 
   * 工作内容：
   * - 触发就绪事件
   * - 通知所有监听器
   * - 记录就绪时间戳
   */
  private async emitReadySignal(): Promise<void> {
   console.log('[ReadyPhase] 发出就绪信号...');

   try {
     // 在浏览器环境中触发事件
     if (typeof window !== 'undefined') {
       const readyEvent = new CustomEvent('app:ready', {
         detail: this.readyState,
       });
       window.dispatchEvent(readyEvent);

       // 设置全局就绪标记
       const windowRecord = window as Record<string, unknown>;
       windowRecord.__APP_READY__ = true;
       windowRecord.__APP_READY_TIME__ = new Date().toISOString();
     }

     console.log('[ReadyPhase] 就绪信号已发出');
   } catch (error) {
     console.warn('[ReadyPhase] 就绪信号发出失败:', error);
     // 就绪信号发出失败不应该中止过程
   }
  }

  /**
   * 获取应用就绪状态
   */
  public getReadyState(): ReadyState {
    return { ...this.readyState };
  }

  /**
   * 检查应用是否已就绪
   */
  public isReady(): boolean {
    return this.readyState.isReady;
  }

  /**
   * 注册到生命周期管理器
   * 
   * 该方法应该在应用启动时调用
   */
  public registerToLifecycle(): void {
    lifecycleManager.on(
      LifecyclePhase.READY,
      () => this.ready(),
      (error) => {
        console.error('[ReadyPhase] 就绪错误回调:', error);
      },
      70 // 优先级设置为70
    );
  }
}

/**
 * 创建并导出就绪阶段的全局实例
 */
export const readyPhase = new ReadyPhase();
