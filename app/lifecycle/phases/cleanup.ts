/**
 * 应用清理和卸载阶段模块
 * 
 * 负责应用程序的清理和卸载工作
 * 包括：
 * - 停止运行时进程
 * - 释放内存资源
 * - 保存应用状态
 * - 移除事件监听器
 * - 清理DOM结构
 */

import { lifecycleManager } from '../manager';
import { LifecyclePhase } from '../types';
import { runningPhase } from './running';
import { mountPhase } from './mount';

/**
 * 清理配置接口
 */
export interface CleanupPhaseConfig {
  /**
   * 是否保存应用状态
   */
  saveApplicationState?: boolean;

  /**
   * 是否清理缓存
   */
  clearCache?: boolean;

  /**
   * 是否清理本地存储
   */
  clearLocalStorage?: boolean;

  /**
   * 清理超时时间
   */
  cleanupTimeout?: number;
}

/**
 * 清理统计接口
 */
export interface CleanupStatistics {
  /**
   * 已释放的内存（字节）
   */
  freedMemory: number;

  /**
   * 已移除的事件监听器数量
   */
  removedListeners: number;

  /**
   * 已清理的缓存项数量
   */
  clearedCacheItems: number;

  /**
   * 清理耗时（毫秒）
   */
  cleanupDuration: number;
}

/**
 * 清理和卸载阶段处理器类
 * 
 * 该类负责管理应用的清理和卸载过程
 * 确保资源被正确释放和清理
 */
export class CleanupPhase {
  /**
   * 清理配置
   */
  private config: CleanupPhaseConfig;

  /**
   * 清理统计
   */
  private statistics: CleanupStatistics = {
    freedMemory: 0,
    removedListeners: 0,
    clearedCacheItems: 0,
    cleanupDuration: 0,
  };

  /**
   * 构造函数
   * 
   * @param config 清理配置对象
   */
  constructor(config?: CleanupPhaseConfig) {
    this.config = {
      saveApplicationState: config?.saveApplicationState ?? true,
      clearCache: config?.clearCache ?? true,
      clearLocalStorage: config?.clearLocalStorage ?? false,
      cleanupTimeout: config?.cleanupTimeout ?? 10000,
    };
  }

  /**
   * 执行清理过程
   * 
   * 执行步骤：
   * 1. 停止应用运行
   * 2. 保存应用状态
   * 3. 清理缓存和存储
   * 4. 移除事件监听器
   * 5. 释放内存资源
   */
  public async cleanup(): Promise<void> {
    const startTime = Date.now();
    console.log('[CleanupPhase] 开始应用清理...');

    try {
      // 步骤1: 停止应用运行
      await this.stopApplication();

      // 步骤2: 保存应用状态
      if (this.config.saveApplicationState) {
        await this.saveState();
      }

      // 步骤3: 清理缓存和存储
      await this.clearStorages();

      // 步骤4: 移除事件监听器
      await this.removeEventListeners();

      // 步骤5: 释放内存资源
      await this.freeMemoryResources();

      this.statistics.cleanupDuration = Date.now() - startTime;

      console.log('[CleanupPhase] 清理完成', {
        duration: this.statistics.cleanupDuration,
        statistics: this.statistics,
      });
    } catch (error) {
      console.error('[CleanupPhase] 清理失败:', error);
      throw error;
    }
  }

  /**
   * 停止应用运行
   * 
   * 工作内容：
   * - 停止运行时进程
   * - 关闭心跳检测
   * - 停止事件处理
   */
  private async stopApplication(): Promise<void> {
    console.log('[CleanupPhase] 停止应用运行...');

    try {
      // 停止运行时进程
      runningPhase.stop();
      console.log('[CleanupPhase] 运行时进程已停止');

      // 清除全局运行标记
      if (typeof window !== 'undefined') {
        const windowRecord = window as Record<string, unknown>;
        windowRecord.__APP_RUNNING__ = false;
      }
    } catch (error) {
      console.warn('[CleanupPhase] 停止应用失败:', error);
    }
  }

  /**
   * 保存应用状态
   * 
   * 工作内容：
   * - 获取当前应用状态
   * - 序列化状态数据
   * - 保存到本地存储
   */
  private async saveState(): Promise<void> {
    console.log('[CleanupPhase] 保存应用状态...');

    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        // 获取运行统计信息
        const runningStats = runningPhase.getStatistics();

        // 创建应用状态对象
        interface AppState {
          lastRunTime: string;
          statistics: typeof runningStats;
          version: string;
        }

        const appState: AppState = {
          lastRunTime: new Date().toISOString(),
          statistics: runningStats,
          version: '1.0.0',
        };

        // 保存到本地存储
        localStorage.setItem('__APP_STATE__', JSON.stringify(appState));
        console.log('[CleanupPhase] 应用状态已保存');
      }
    } catch (error) {
      console.warn('[CleanupPhase] 保存状态失败:', error);
    }
  }

  /**
   * 清理缓存和存储
   * 
   * 工作内容：
   * - 清理内存缓存
   * - 清理会话存储
   * - 清理本地存储（可选）
   */
  private async clearStorages(): Promise<void> {
    console.log('[CleanupPhase] 清理缓存和存储...');

    try {
      if (typeof window !== 'undefined') {
        // 清理全局资源
        interface AppResources {
          cache?: Record<string, unknown>;
          queue?: unknown[];
          events?: Record<string, unknown>;
        }

        const windowWithResources = window as Record<string, AppResources | undefined>;
        if (windowWithResources.__APP_RESOURCES__) {
          const resources = windowWithResources.__APP_RESOURCES__;
          if (resources?.cache) {
            const cacheSize = Object.keys(resources.cache).length;
            this.statistics.clearedCacheItems = cacheSize;
            resources.cache = {};
            console.log(`[CleanupPhase] 已清理 ${cacheSize} 个缓存项`);
          }
        }

        // 清理会话存储
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.clear();
          console.log('[CleanupPhase] 会话存储已清理');
        }

        // 清理本地存储（如果配置）
        if (this.config.clearLocalStorage && typeof localStorage !== 'undefined') {
          localStorage.clear();
          console.log('[CleanupPhase] 本地存储已清理');
        }
      }
    } catch (error) {
      console.warn('[CleanupPhase] 存储清理失败:', error);
    }
  }

  /**
   * 移除事件监听器
   * 
   * 工作内容：
   * - 移除全局事件监听器
   * - 移除DOM事件监听器
   * - 移除自定义事件监听器
   */
  private async removeEventListeners(): Promise<void> {
    console.log('[CleanupPhase] 移除事件监听器...');

    try {
      if (typeof window !== 'undefined') {
        // 移除通过挂载阶段添加的事件监听器
        mountPhase.unmountEventListeners();

        // 移除全局事件总线
        interface EventBus {
          listeners?: Map<string, unknown>;
        }

        const windowWithEventBus = window as Record<string, EventBus | undefined>;
        const eventBus = windowWithEventBus.__EVENT_BUS__;
        if (eventBus && eventBus.listeners) {
          eventBus.listeners.clear();
          delete windowWithEventBus.__EVENT_BUS__;
          console.log('[CleanupPhase] 事件总线已清理');
        }

        this.statistics.removedListeners++;
      }
    } catch (error) {
      console.warn('[CleanupPhase] 事件监听器移除失败:', error);
    }
  }

  /**
   * 释放内存资源
   * 
   * 工作内容：
   * - 清理全局变量
   * - 移除全局对象引用
   * - 清理计时器和延迟执行
   */
  private async freeMemoryResources(): Promise<void> {
    console.log('[CleanupPhase] 释放内存资源...');

    try {
      if (typeof window !== 'undefined') {
        // 清理全局配置
        const windowRecord = window as Record<string, unknown>;
        delete windowRecord.__APP_CONFIG__;
        delete windowRecord.__APP_RESOURCES__;
        delete windowRecord.__APP_READY__;
        delete windowRecord.__APP_STYLES__;
        delete windowRecord.__APP_RUNTIME__;
        delete windowRecord.__BOOTSTRAP_HOOKS__;

        console.log('[CleanupPhase] 全局变量已清理');
      }

      // 记录释放的内存（估算）
      this.statistics.freedMemory = this.statistics.clearedCacheItems * 1024; // 估算每项1KB

      console.log(
        `[CleanupPhase] 已释放约 ${Math.round(this.statistics.freedMemory / 1024)}KB 内存`
      );
    } catch (error) {
      console.warn('[CleanupPhase] 内存释放失败:', error);
    }
  }

  /**
   * 执行卸载过程
   * 
   * 执行步骤：
   * 1. 执行清理过程
   * 2. 清理DOM结构
   * 3. 重置生命周期管理器
   * 4. 清理监听器注册
   */
  public async unmount(): Promise<void> {
    console.log('[UnmountPhase] 开始应用卸载...');

    try {
      // 步骤1: 执行清理过程（如果还未执行）
      if (this.statistics.cleanupDuration === 0) {
        await this.cleanup();
      }

      // 步骤2: 清理DOM结构
      mountPhase.clearDOM();

      // 步骤3: 重置生命周期管理器
      // 注意：不直接调用reset以避免循环依赖
      console.log('[UnmountPhase] 准备重置生命周期管理器');

      console.log('[UnmountPhase] 卸载完成');
    } catch (error) {
      console.error('[UnmountPhase] 卸载失败:', error);
      throw error;
    }
  }

  /**
   * 获取清理统计信息
   */
  public getStatistics(): CleanupStatistics {
    return { ...this.statistics };
  }

  /**
   * 注册到生命周期管理器
   * 
   * 该方法应该在应用启动时调用
   */
  public registerCleanupToLifecycle(): void {
    lifecycleManager.on(
      LifecyclePhase.CLEANUP,
      () => this.cleanup(),
      (error) => {
        console.error('[CleanupPhase] 清理错误回调:', error);
      },
      50 // 优先级设置为50
    );
  }

  /**
   * 注册卸载到生命周期管理器
   */
  public registerUnmountToLifecycle(): void {
    lifecycleManager.on(
      LifecyclePhase.UNMOUNT,
      () => this.unmount(),
      (error) => {
        console.error('[UnmountPhase] 卸载错误回调:', error);
      },
      40 // 优先级设置为40
    );
  }
}

/**
 * 创建并导出清理和卸载阶段的全局实例
 */
export const cleanupPhase = new CleanupPhase();
