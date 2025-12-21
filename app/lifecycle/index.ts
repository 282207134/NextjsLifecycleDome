/**
 * 生命周期管理系统 - 主导出文件
 * 
 * 该文件将所有生命周期相关的模块和实例聚合在一起
 * 提供一个统一的接口来管理应用程序的完整生命周期
 */

// ===== 导出类型定义 =====
export type {
  LifecycleCallback,
  LifecycleErrorCallback,
  LifecyclePhaseInfo,
  LifecycleManagerConfig,
  LifecycleListener,
  LifecycleManagerState,
} from './types';

export { LifecyclePhase } from './types';

// ===== 导出生命周期管理器 =====
export { LifecycleManager, lifecycleManager } from './manager';

// ===== 导出初始化阶段 =====
export type { InitPhaseConfig } from './phases/init';
export { InitPhase, initPhase } from './phases/init';

// ===== 导出引导阶段 =====
export type { BootstrapPhaseConfig, BootstrapModule } from './phases/bootstrap';
export { BootstrapPhase, bootstrapPhase } from './phases/bootstrap';

// ===== 导出挂载阶段 =====
export type { MountPhaseConfig, DOMElementInfo } from './phases/mount';
export { MountPhase, mountPhase } from './phases/mount';

// ===== 导出就绪阶段 =====
export type { ReadyPhaseConfig, ReadyState } from './phases/ready';
export { ReadyPhase, readyPhase } from './phases/ready';

// ===== 导出运行阶段 =====
export type { RunningPhaseConfig, RuntimeStatistics } from './phases/running';
export { RunningPhase, runningPhase } from './phases/running';

// ===== 导出清理和卸载阶段 =====
export type { CleanupPhaseConfig, CleanupStatistics } from './phases/cleanup';
export { CleanupPhase, cleanupPhase } from './phases/cleanup';

/**
 * 生命周期初始化函数
 * 
 * 该函数应该在应用启动时调用，以注册所有生命周期阶段
 * 并准备生命周期系统
 */
export function initializeLifecycleSystem(): void {
  console.log('========================================');
  console.log('初始化生命周期管理系统');
  console.log('========================================');

  // 注册所有生命周期阶段到管理器
  initPhase.registerToLifecycle();
  bootstrapPhase.registerToLifecycle();
  mountPhase.registerToLifecycle();
  readyPhase.registerToLifecycle();
  runningPhase.registerToLifecycle();
  cleanupPhase.registerCleanupToLifecycle();
  cleanupPhase.registerUnmountToLifecycle();

  console.log('生命周期管理系统初始化完成');
  console.log('=========================================');
}

/**
 * 启动应用程序的完整生命周期
 * 
 * 该函数执行以下阶段：
 * 1. INIT - 初始化
 * 2. BOOTSTRAP - 引导
 * 3. MOUNT - 挂载
 * 4. READY - 就绪
 * 5. RUNNING - 运行
 * 
 * @throws 如果任何阶段执行失败且stopOnError为true，则抛出错误
 */
export async function startApplication(): Promise<void> {
  console.log('=========================================');
  console.log('启动应用程序');
  console.log('=========================================');

  try {
    await lifecycleManager.runFullLifecycle();
    console.log('应用程序已成功启动');
  } catch (error) {
    console.error('应用程序启动失败:', error);
    throw error;
  }
}

/**
 * 停止应用程序并执行清理
 * 
 * 该函数执行以下阶段：
 * 1. CLEANUP - 清理
 * 2. UNMOUNT - 卸载
 */
export async function stopApplication(): Promise<void> {
  console.log('=========================================');
  console.log('停止应用程序');
  console.log('=========================================');

  try {
    await lifecycleManager.runCleanupLifecycle();
    console.log('应用程序已成功停止');
  } catch (error) {
    console.error('应用程序停止失败:', error);
    // 不抛出错误，确保清理过程完全执行
  }
}

/**
 * 生命周期状态接口
 */
export interface LifecycleStatusResult {
  managerState: LifecycleManagerState;
  phaseHistory: LifecyclePhaseInfo[];
  runningStats: RuntimeStatistics;
  cleanupStats: CleanupStatistics;
  isReady: boolean;
  isInitialized: boolean;
}

/**
 * 获取生命周期管理器的当前状态
 * 
 * @returns 返回当前的生命周期状态和信息
 */
export function getLifecycleStatus(): LifecycleStatusResult {
  return {
    managerState: lifecycleManager.getState(),
    phaseHistory: lifecycleManager.getPhaseHistory(),
    runningStats: runningPhase.getStatistics(),
    cleanupStats: cleanupPhase.getStatistics(),
    isReady: readyPhase.isReady(),
    isInitialized: initPhase.isInitialized(),
  };
}

/**
 * 注册一个生命周期事件监听器
 * 
 * @param phase 要监听的生命周期阶段
 * @param callback 执行的回调函数
 * @param errorCallback 可选的错误处理回调
 * @param priority 可选的优先级
 * @returns 返回监听器的ID，可用于后续移除
 */
export function onLifecyclePhase(
  phase: LifecyclePhase,
  callback: () => void | Promise<void>,
  errorCallback?: (error: Error) => void | Promise<void>,
  priority?: number
): string {
  return lifecycleManager.on(phase, callback, errorCallback, priority);
}

/**
 * 移除一个已注册的生命周期事件监听器
 * 
 * @param phase 监听器所监听的生命周期阶段
 * @param listenerId 监听器的ID
 * @returns 如果成功移除则返回true
 */
export function offLifecyclePhase(phase: LifecyclePhase, listenerId: string): boolean {
  return lifecycleManager.off(phase, listenerId);
}
