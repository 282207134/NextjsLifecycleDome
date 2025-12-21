/**
 * 应用运行阶段模块
 * 
 * 负责应用程序的运行时管理
 * 包括：
 * - 用户交互处理
 * - 状态管理
 * - 数据更新
 * - 错误监控
 * - 性能跟踪
 */

import { lifecycleManager } from '../manager';
import { LifecyclePhase } from '../types';

/**
 * 运行阶段配置接口
 */
export interface RunningPhaseConfig {
  /**
   * 是否启用错误监控
   */
  enableErrorMonitoring?: boolean;

  /**
   * 是否启用性能跟踪
   */
  enablePerformanceTracking?: boolean;

  /**
   * 错误重试次数
   */
  errorRetryCount?: number;

  /**
   * 心跳检测间隔（毫秒）
   */
  heartbeatInterval?: number;
}

/**
 * 运行时统计接口
 */
export interface RuntimeStatistics {
  /**
   * 应用运行时长（毫秒）
   */
  uptime: number;

  /**
   * 处理的事件数量
   */
  eventsProcessed: number;

  /**
   * 发生的错误数量
   */
  errorsEncountered: number;

  /**
   * 当前的帧率
   */
  currentFPS?: number;

  /**
   * 平均响应时间（毫秒）
   */
  averageResponseTime?: number;
}

/**
 * 运行阶段处理器类
 * 
 * 该类负责管理应用的运行时行为
 * 包括事件处理、状态管理和监控
 */
export class RunningPhase {
  /**
   * 运行配置
   */
  private config: RunningPhaseConfig;

  /**
   * 运行时统计
   */
  private statistics: RuntimeStatistics = {
    uptime: 0,
    eventsProcessed: 0,
    errorsEncountered: 0,
  };

  /**
   * 应用启动时间
   */
  private startTime: number = Date.now();

  /**
   * 心跳检测计时器ID
   */
  private heartbeatTimer: NodeJS.Timeout | null = null;

  /**
   * 运行状态标志
   */
  private isRunning: boolean = false;

  /**
   * 构造函数
   * 
   * @param config 运行配置对象
   */
  constructor(config?: RunningPhaseConfig) {
    this.config = {
      enableErrorMonitoring: config?.enableErrorMonitoring ?? true,
      enablePerformanceTracking: config?.enablePerformanceTracking ?? true,
      errorRetryCount: config?.errorRetryCount ?? 3,
      heartbeatInterval: config?.heartbeatInterval ?? 5000,
    };
  }

  /**
   * 开始应用运行
   * 
   * 执行步骤：
   * 1. 初始化运行时环境
   * 2. 启动事件处理系统
   * 3. 启动监控系统
   * 4. 启动心跳检测
   * 5. 标记为正在运行
   */
  public async run(): Promise<void> {
    console.log('[RunningPhase] 应用开始运行...');

    try {
      // 步骤1: 初始化运行时环境
      await this.initializeRuntime();

      // 步骤2: 启动事件处理系统
      await this.startEventProcessing();

      // 步骤3: 启动监控系统
      if (this.config.enableErrorMonitoring) {
        await this.startMonitoring();
      }

      // 步骤4: 启动心跳检测
      await this.startHeartbeat();

      // 步骤5: 标记为正在运行
      this.isRunning = true;

      console.log('[RunningPhase] 应用运行初始化完成');
    } catch (error) {
      console.error('[RunningPhase] 运行初始化失败:', error);
      throw error;
    }
  }

  /**
   * 初始化运行时环境
   * 
   * 工作内容：
   * - 设置全局运行时变量
   * - 初始化事件队列
   * - 初始化状态存储
   */
  private async initializeRuntime(): Promise<void> {
    console.log('[RunningPhase] 初始化运行时环境...');

    try {
      // 在浏览器环境中设置运行时
      if (typeof window !== 'undefined') {
        interface AppRuntime {
          startTime: number;
          eventQueue: unknown[];
          stateStore: Record<string, unknown>;
        }

        const windowRecord = window as Record<string, unknown>;
        windowRecord.__APP_RUNNING__ = true;
        windowRecord.__APP_RUNTIME__ = {
          startTime: this.startTime,
          eventQueue: [],
          stateStore: {},
        } as AppRuntime;
      }

      console.log('[RunningPhase] 运行时环境初始化完成');
    } catch (error) {
      console.error('[RunningPhase] 运行时初始化失败:', error);
      throw error;
    }
  }

  /**
   * 启动事件处理系统
   * 
   * 工作内容：
   * - 初始化事件总线
   * - 设置事件拦截器
   * - 注册默认事件处理器
   */
  private async startEventProcessing(): Promise<void> {
    console.log('[RunningPhase] 启动事件处理系统...');

    try {
      // 创建事件总线
      type EventCallback = (data: unknown) => void;
      interface EventBus {
        listeners: Map<string, EventCallback[]>;
        on: (event: string, callback: EventCallback) => void;
        emit: (event: string, data: unknown) => void;
      }

      const eventBus: EventBus = {
        listeners: new Map<string, EventCallback[]>(),
        
        on: (event: string, callback: EventCallback) => {
          if (!eventBus.listeners.has(event)) {
            eventBus.listeners.set(event, []);
          }
          eventBus.listeners.get(event)!.push(callback);
        },
        
        emit: (event: string, data: unknown) => {
          this.statistics.eventsProcessed++;
          const callbacks = eventBus.listeners.get(event) || [];
          callbacks.forEach((cb) => {
            try {
              cb(data);
            } catch (error) {
              console.error(`[RunningPhase.Event] 事件处理失败: ${event}`, error);
              this.statistics.errorsEncountered++;
            }
          });
        },
      };

      if (typeof window !== 'undefined') {
        const windowRecord = window as Record<string, EventBus>;
        windowRecord.__EVENT_BUS__ = eventBus;
      }

      console.log('[RunningPhase] 事件处理系统已启动');
    } catch (error) {
      console.error('[RunningPhase] 事件处理系统启动失败:', error);
      throw error;
    }
  }

  /**
   * 启动监控系统
   * 
   * 工作内容：
   * - 启动错误监控
   * - 启动性能监控
   * - 启动网络监控
   */
  private async startMonitoring(): Promise<void> {
    console.log('[RunningPhase] 启动监控系统...');

    try {
      // 启动错误监控
      if (typeof window !== 'undefined') {
        window.addEventListener('error', (event: ErrorEvent) => {
          this.statistics.errorsEncountered++;
          console.error('[RunningPhase.Monitor] 运行时错误:', event.error);
        });

        window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
          this.statistics.errorsEncountered++;
          console.error('[RunningPhase.Monitor] 未捕获的Promise拒绝:', event.reason);
        });
      }

      // 启动性能监控
      if (this.config.enablePerformanceTracking && typeof window !== 'undefined') {
        if ('PerformanceObserver' in window) {
          try {
            const observer = new PerformanceObserver((list: PerformanceEntryList) => {
              for (const entry of list.getEntries()) {
                console.log(
                  `[RunningPhase.Performance] ${entry.name}: ${entry.duration}ms`
                );
              }
            });
            observer.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
          } catch {
            console.warn('[RunningPhase] 性能观察器初始化失败');
          }
        }
      }

      console.log('[RunningPhase] 监控系统已启动');
    } catch (error) {
      console.warn('[RunningPhase] 监控系统启动失败:', error);
      // 监控系统失败不应中止运行
    }
  }

  /**
   * 启动心跳检测
   * 
   * 定期检查应用的健康状态
   */
  private async startHeartbeat(): Promise<void> {
    console.log('[RunningPhase] 启动心跳检测...');

    try {
      this.heartbeatTimer = setInterval(() => {
        const uptime = Date.now() - this.startTime;
        this.statistics.uptime = uptime;

        if (uptime % (this.config.heartbeatInterval! * 2) === 0) {
          console.log(
            `[RunningPhase.Heartbeat] 应用运行中... (运行时长: ${Math.round(uptime / 1000)}s, 事件数: ${this.statistics.eventsProcessed}, 错误数: ${this.statistics.errorsEncountered})`
          );
        }
      }, this.config.heartbeatInterval);

      console.log('[RunningPhase] 心跳检测已启动');
    } catch (error) {
      console.error('[RunningPhase] 心跳检测启动失败:', error);
      throw error;
    }
  }

  /**
   * 处理应用事件
   * 
   * @param eventName 事件名称
   * @param eventData 事件数据
   */
  public async handleEvent(eventName: string, eventData: unknown): Promise<void> {
    if (!this.isRunning) {
      console.warn('[RunningPhase] 应用未运行，无法处理事件');
      return;
    }

    try {
      this.statistics.eventsProcessed++;
      console.log(`[RunningPhase.Event] 处理事件: ${eventName}`, eventData);
    } catch (error) {
      this.statistics.errorsEncountered++;
      console.error(`[RunningPhase.Event] 事件处理失败: ${eventName}`, error);
    }
  }

  /**
   * 停止应用运行
   * 
   * 该方法应该在应用卸载时调用
   */
  public stop(): void {
    console.log('[RunningPhase] 停止应用运行...');

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
    }

    this.isRunning = false;

    console.log('[RunningPhase] 应用已停止', {
      uptime: this.statistics.uptime,
      eventsProcessed: this.statistics.eventsProcessed,
      errorsEncountered: this.statistics.errorsEncountered,
    });
  }

  /**
   * 获取运行时统计
   */
  public getStatistics(): RuntimeStatistics {
    return { ...this.statistics };
  }

  /**
   * 检查应用是否正在运行
   */
  public isApplicationRunning(): boolean {
    return this.isRunning;
  }

  /**
   * 注册到生命周期管理器
   * 
   * 该方法应该在应用启动时调用
   */
  public registerToLifecycle(): void {
    lifecycleManager.on(
      LifecyclePhase.RUNNING,
      () => this.run(),
      (error) => {
        console.error('[RunningPhase] 运行错误回调:', error);
      },
      60 // 优先级设置为60
    );
  }
}

/**
 * 创建并导出运行阶段的全局实例
 */
export const runningPhase = new RunningPhase();
