/**
 * 生命周期管理器核心模块
 * 
 * 该模块实现了应用程序完整的生命周期管理功能
 * 它负责协调和执行各个生命周期阶段，以及管理事件监听器
 */

import {
  LifecyclePhase,
  LifecycleCallback,
  LifecycleErrorCallback,
  LifecycleListener,
  LifecycleManagerState,
  LifecycleManagerConfig,
  LifecyclePhaseInfo,
} from './types';

/**
 * 生命周期管理器类
 * 
 * 负责：
 * 1. 管理应用程序的整个生命周期过程
 * 2. 维护和触发生命周期事件监听器
 * 3. 记录和报告每个生命周期阶段的执行信息
 * 4. 处理生命周期阶段之间的转换
 */
export class LifecycleManager {
  /**
   * 生命周期管理器的配置
   */
  private config: Required<LifecycleManagerConfig>;

  /**
   * 生命周期管理器的当前状态
   */
  private state: LifecycleManagerState;

  /**
   * 所有已注册的生命周期事件监听器
   * 按生命周期阶段分组存储
   */
  private listeners: Map<LifecyclePhase, LifecycleListener[]>;

  /**
   * 生命周期阶段的执行历史
   * 用于记录应用启动到现在的所有生命周期事件
   */
  private phaseHistory: LifecyclePhaseInfo[];

  /**
   * 生命周期管理器的构造函数
   * 
   * @param config 可选的配置对象，用于自定义管理器的行为
   */
  constructor(config?: LifecycleManagerConfig) {
    // 设置默认配置
    this.config = {
      enableDebugLogging: config?.enableDebugLogging ?? false,
      phaseTimeout: config?.phaseTimeout ?? 30000, // 默认30秒超时
      stopOnError: config?.stopOnError ?? true,
    };

    // 初始化状态
    this.state = {
      currentPhase: LifecyclePhase.INIT,
      completedPhases: [],
      isExecuting: false,
      isInitialized: false,
    };

    // 初始化监听器存储
    this.listeners = new Map();
    Object.values(LifecyclePhase).forEach((phase) => {
      this.listeners.set(phase as LifecyclePhase, []);
    });

    // 初始化执行历史
    this.phaseHistory = [];

    this.log('生命周期管理器已初始化', { config: this.config });
  }

  /**
   * 注册一个生命周期事件监听器
   * 
   * @param phase 要监听的生命周期阶段
   * @param callback 当生命周期阶段触发时执行的回调函数
   * @param errorCallback 可选的错误处理回调函数
   * @param priority 可选的优先级（数字越大优先级越高）
   * @returns 返回监听器的唯一标识符，可用于后续的移除操作
   */
  public on(
    phase: LifecyclePhase,
    callback: LifecycleCallback,
    errorCallback?: LifecycleErrorCallback,
    priority?: number
  ): string {
    // 生成唯一的监听器ID
    const listenerId = this.generateListenerId();

    // 创建监听器对象
    const listener: LifecycleListener = {
      id: listenerId,
      phase,
      callback,
      errorCallback,
      priority: priority ?? 0,
    };

    // 获取该阶段的监听器数组
    const phaseListeners = this.listeners.get(phase) || [];

    // 将监听器添加到数组中
    phaseListeners.push(listener);

    // 按优先级排序（优先级高的在前）
    phaseListeners.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

    // 更新监听器存储
    this.listeners.set(phase, phaseListeners);

    this.log(`监听器已注册: ${listenerId}`, { phase, priority });

    return listenerId;
  }

  /**
   * 移除一个已注册的生命周期事件监听器
   * 
   * @param phase 监听器所监听的生命周期阶段
   * @param listenerId 监听器的唯一标识符
   * @returns 如果成功移除则返回true，否则返回false
   */
  public off(phase: LifecyclePhase, listenerId: string): boolean {
    const phaseListeners = this.listeners.get(phase);
    if (!phaseListeners) {
      return false;
    }

    const initialLength = phaseListeners.length;
    const filteredListeners = phaseListeners.filter((l) => l.id !== listenerId);
    this.listeners.set(phase, filteredListeners);

    const removed = filteredListeners.length < initialLength;
    if (removed) {
      this.log(`监听器已移除: ${listenerId}`, { phase });
    }

    return removed;
  }

  /**
   * 执行指定生命周期阶段的所有监听器
   * 
   * @param phase 要执行的生命周期阶段
   * @throws 如果阶段执行过程中发生错误且stopOnError为true，则抛出错误
   */
  public async executePhase(phase: LifecyclePhase): Promise<void> {
    // 检查是否已在执行其他阶段
    if (this.state.isExecuting) {
      throw new Error('另一个生命周期阶段正在执行，无法启动新的阶段');
    }

    // 更新状态
    this.state.isExecuting = true;
    this.state.currentPhase = phase;

    // 创建阶段信息记录
    const phaseInfo: LifecyclePhaseInfo = {
      phase,
      startTime: Date.now(),
      completed: false,
      description: this.getPhaseDescription(phase),
    };

    this.log(`开始执行生命周期阶段: ${phase}`, { description: phaseInfo.description });

    try {
      // 获取该阶段的所有监听器
      const phaseListeners = this.listeners.get(phase) || [];

      // 按顺序执行所有监听器
      for (const listener of phaseListeners) {
        try {
          this.log(`执行监听器: ${listener.id}`, { phase });

          // 创建带超时的Promise
          await this.executeWithTimeout(
            listener.callback(),
            this.config.phaseTimeout
          );

          this.log(`监听器执行完成: ${listener.id}`, { phase });
        } catch (error) {
          const err = error instanceof Error ? error : new Error(String(error));
          phaseInfo.error = err;

          this.log(`监听器执行失败: ${listener.id}`, { phase, error: err.message });

          // 执行错误处理回调
          if (listener.errorCallback) {
            try {
              await listener.errorCallback(err);
            } catch (errorCallbackError) {
              this.log(`错误处理回调执行失败`, {
                error: errorCallbackError instanceof Error ? errorCallbackError.message : String(errorCallbackError),
              });
            }
          }

          // 如果启用了错误停止，则中止执行
          if (this.config.stopOnError) {
            throw err;
          }
        }
      }

      // 标记阶段完成
      phaseInfo.completed = true;
      phaseInfo.endTime = Date.now();

      this.log(`生命周期阶段执行完成: ${phase}`, {
        duration: phaseInfo.endTime - phaseInfo.startTime,
      });

      // 如果执行到就绪阶段，标记应用已初始化
      if (phase === LifecyclePhase.READY) {
        this.state.isInitialized = true;
      }
    } catch (error) {
      phaseInfo.completed = false;
      phaseInfo.endTime = Date.now();

      const err = error instanceof Error ? error : new Error(String(error));
      phaseInfo.error = err;

      this.log(`生命周期阶段执行失败: ${phase}`, { error: err.message });

      throw err;
    } finally {
      // 更新状态
      this.state.isExecuting = false;
      this.state.completedPhases.push(phaseInfo);
      this.phaseHistory.push(phaseInfo);
    }
  }

  /**
   * 执行完整的应用程序生命周期
   * 
   * 按照以下顺序执行所有生命周期阶段：
   * 1. INIT - 初始化阶段
   * 2. BOOTSTRAP - 引导阶段
   * 3. MOUNT - 挂载阶段
   * 4. READY - 就绪阶段
   * 5. RUNNING - 运行阶段
   */
  public async runFullLifecycle(): Promise<void> {
    const phases = [
      LifecyclePhase.INIT,
      LifecyclePhase.BOOTSTRAP,
      LifecyclePhase.MOUNT,
      LifecyclePhase.READY,
      LifecyclePhase.RUNNING,
    ];

    this.log('开始执行完整的应用生命周期');

    for (const phase of phases) {
      try {
        await this.executePhase(phase);
      } catch (error) {
        this.log(`生命周期执行中断: ${phase}`, {
          error: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    }

    this.log('应用生命周期执行完成');
  }

  /**
   * 执行清理和卸载阶段
   * 
   * 按照以下顺序执行：
   * 1. CLEANUP - 清理阶段
   * 2. UNMOUNT - 卸载阶段
   */
  public async runCleanupLifecycle(): Promise<void> {
    const phases = [LifecyclePhase.CLEANUP, LifecyclePhase.UNMOUNT];

    this.log('开始执行清理生命周期');

    for (const phase of phases) {
      try {
        await this.executePhase(phase);
      } catch (error) {
        this.log(`清理生命周期执行中断: ${phase}`, {
          error: error instanceof Error ? error.message : String(error),
        });
        // 不抛出错误，确保清理过程完全执行
      }
    }

    this.log('清理生命周期执行完成');
  }

  /**
   * 获取生命周期管理器的当前状态
   * 
   * @returns 返回管理器的当前状态信息
   */
  public getState(): LifecycleManagerState {
    return { ...this.state };
  }

  /**
   * 获取生命周期执行历史
   * 
   * @returns 返回所有已执行的生命周期阶段信息
   */
  public getPhaseHistory(): LifecyclePhaseInfo[] {
    return [...this.phaseHistory];
  }

  /**
   * 获取指定生命周期阶段的所有监听器
   * 
   * @param phase 要查询的生命周期阶段
   * @returns 返回该阶段的所有监听器
   */
  public getListeners(phase: LifecyclePhase): LifecycleListener[] {
    return [...(this.listeners.get(phase) || [])];
  }

  /**
   * 清除指定生命周期阶段的所有监听器
   * 
   * @param phase 要清除的生命周期阶段
   */
  public clearListeners(phase: LifecyclePhase): void {
    this.listeners.set(phase, []);
    this.log(`已清除生命周期阶段的所有监听器: ${phase}`);
  }

  /**
   * 清除所有生命周期阶段的所有监听器
   */
  public clearAllListeners(): void {
    Object.values(LifecyclePhase).forEach((phase) => {
      this.listeners.set(phase as LifecyclePhase, []);
    });
    this.log('已清除所有生命周期阶段的所有监听器');
  }

  /**
   * 重置生命周期管理器的状态
   */
  public reset(): void {
    this.state = {
      currentPhase: LifecyclePhase.INIT,
      completedPhases: [],
      isExecuting: false,
      isInitialized: false,
    };
    this.phaseHistory = [];
    this.clearAllListeners();
    this.log('生命周期管理器已重置');
  }

  /**
   * ===== 私有方法 =====
   */

  /**
   * 获取生命周期阶段的描述文本
   * 
   * @param phase 生命周期阶段
   * @returns 返回该阶段的描述文本
   */
  private getPhaseDescription(phase: LifecyclePhase): string {
    const descriptions: Record<LifecyclePhase, string> = {
      [LifecyclePhase.INIT]: '应用初始化阶段 - 进行基础配置和资源分配',
      [LifecyclePhase.BOOTSTRAP]:
        '应用引导阶段 - 加载必要的全局依赖和核心模块',
      [LifecyclePhase.MOUNT]: '应用挂载阶段 - 组件挂载到DOM，界面开始渲染',
      [LifecyclePhase.READY]:
        '应用就绪阶段 - 应用完全初始化并准备好接收用户交互',
      [LifecyclePhase.RUNNING]: '应用运行阶段 - 处理用户交互和数据更新',
      [LifecyclePhase.CLEANUP]: '应用清理阶段 - 释放资源并执行清理操作',
      [LifecyclePhase.UNMOUNT]: '应用卸载阶段 - 组件从DOM中移除，应用停止运行',
    };
    return descriptions[phase];
  }

  /**
   * 生成唯一的监听器ID
   * 
   * @returns 返回生成的唯一ID
   */
  private generateListenerId(): string {
    return `listener-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 带超时的执行函数
   * 
   * @param promise 要执行的Promise
   * @param timeout 超时时间（毫秒）
   * @throws 如果执行超时则抛出错误
   */
  private executeWithTimeout(promise: Promise<void>, timeout: number): Promise<void> {
    return new Promise((resolve, reject) => {
      let timeoutId: NodeJS.Timeout;

      const timeoutPromise = new Promise<void>((_, timeoutReject) =>
        (timeoutId = setTimeout(
          () => timeoutReject(new Error(`执行超时: 超过${timeout}毫秒`)),
          timeout
        ))
      );

      Promise.race([promise, timeoutPromise])
        .then(() => {
          clearTimeout(timeoutId);
          resolve();
        })
        .catch((error: Error) => {
          clearTimeout(timeoutId);
          reject(error);
        });
    });
  }

  /**
   * 输出调试日志
   * 
   * @param message 日志消息
   * @param data 可选的附加数据
   */
  private log(message: string, data?: unknown): void {
    if (this.config.enableDebugLogging) {
      const timestamp = new Date().toISOString();
      console.log(
        `[LifecycleManager ${timestamp}] ${message}`,
        data ? JSON.stringify(data, null, 2) : ''
      );
    }
  }
}

/**
 * 创建并导出全局的生命周期管理器实例
 */
export const lifecycleManager = new LifecycleManager({
  enableDebugLogging: process.env.NODE_ENV === 'development',
  phaseTimeout: 30000,
  stopOnError: false,
});
