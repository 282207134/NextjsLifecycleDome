/**
 * 生命周期类型定义模块
 * 
 * 本模块定义了应用程序的各个生命周期阶段和相关类型
 * 生命周期是指从应用初始化到完全加载运行的整个过程
 */

/**
 * 生命周期事件监听器的回调函数类型
 */
export type LifecycleCallback = () => void | Promise<void>;

/**
 * 生命周期事件监听器的错误处理回调函数类型
 */
export type LifecycleErrorCallback = (error: Error) => void | Promise<void>;

/**
 * 应用程序的生命周期阶段枚举
 * 
 * 详细说明：
 * - INIT: 初始化阶段，应用程序刚开始启动，进行基础配置和资源分配
 * - BOOTSTRAP: 引导阶段，加载必要的全局依赖和核心模块
 * - MOUNT: 挂载阶段，组件开始挂载到DOM，应用界面开始渲染
 * - READY: 就绪阶段，应用程序已完全初始化并准备好接收用户交互
 * - RUNNING: 运行阶段，应用程序正在正常运行，处理用户交互和数据更新
 * - CLEANUP: 清理阶段，应用程序准备卸载，释放资源并执行清理操作
 * - UNMOUNT: 卸载阶段，组件从DOM中移除，应用程序停止运行
 */
export enum LifecyclePhase {
  INIT = 'INIT',           // 初始化阶段
  BOOTSTRAP = 'BOOTSTRAP', // 引导阶段
  MOUNT = 'MOUNT',         // 挂载阶段
  READY = 'READY',         // 就绪阶段
  RUNNING = 'RUNNING',     // 运行阶段
  CLEANUP = 'CLEANUP',     // 清理阶段
  UNMOUNT = 'UNMOUNT',     // 卸载阶段
}

/**
 * 生命周期阶段的详细信息接口
 */
export interface LifecyclePhaseInfo {
  /**
   * 生命周期阶段
   */
  phase: LifecyclePhase;
  
  /**
   * 阶段开始时的时间戳
   */
  startTime: number;
  
  /**
   * 阶段结束时的时间戳（可能未定义，如果阶段未结束）
   */
  endTime?: number;
  
  /**
   * 阶段是否完成
   */
  completed: boolean;
  
  /**
   * 阶段执行过程中的错误（如果有的话）
   */
  error?: Error;
  
  /**
   * 阶段的描述信息
   */
  description: string;
}

/**
 * 生命周期管理器的配置接口
 */
export interface LifecycleManagerConfig {
  /**
   * 是否启用详细的日志输出
   */
  enableDebugLogging?: boolean;
  
  /**
   * 单个生命周期阶段的执行超时时间（毫秒）
   */
  phaseTimeout?: number;
  
  /**
   * 是否在发生错误时中止其他阶段的执行
   */
  stopOnError?: boolean;
}

/**
 * 生命周期事件监听器的接口
 */
export interface LifecycleListener {
  /**
   * 监听器的唯一标识符
   */
  id: string;
  
  /**
   * 监听的生命周期阶段
   */
  phase: LifecyclePhase;
  
  /**
   * 执行的回调函数
   */
  callback: LifecycleCallback;
  
  /**
   * 错误处理回调函数
   */
  errorCallback?: LifecycleErrorCallback;
  
  /**
   * 监听器的优先级（数字越大优先级越高）
   */
  priority?: number;
}

/**
 * 生命周期管理器的状态接口
 */
export interface LifecycleManagerState {
  /**
   * 当前所处的生命周期阶段
   */
  currentPhase: LifecyclePhase;
  
  /**
   * 所有已完成的生命周期阶段信息
   */
  completedPhases: LifecyclePhaseInfo[];
  
  /**
   * 是否正在执行某个生命周期阶段
   */
  isExecuting: boolean;
  
  /**
   * 应用程序是否已完全初始化
   */
  isInitialized: boolean;
}
