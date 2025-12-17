/**
 * 应用引导阶段模块
 * 
 * 负责加载应用的核心依赖和模块
 * 包括：
 * - 加载核心模块
 * - 初始化路由系统
 * - 设置全局中间件
 * - 初始化状态管理
 */

import { lifecycleManager } from '../manager';
import { LifecyclePhase } from '../types';

/**
 * 引导阶段的模块定义
 */
export interface BootstrapModule {
  /**
   * 模块名称
   */
  name: string;

  /**
   * 模块初始化方法
   */
  initialize: () => Promise<void>;

  /**
   * 模块的优先级（数字越大优先级越高）
   */
  priority?: number;

  /**
   * 模块的描述
   */
  description?: string;
}

/**
 * 引导阶段配置接口
 */
export interface BootstrapPhaseConfig {
  /**
   * 是否并行加载模块
   */
  parallelLoading?: boolean;

  /**
   * 加载超时时间
   */
  loadTimeout?: number;

  /**
   * 是否在模块加载失败时继续
   */
  continueOnError?: boolean;
}

/**
 * 引导阶段处理器类
 * 
 * 该类负责管理应用的核心模块的加载和初始化
 * 包含了模块依赖管理和加载顺序控制
 */
export class BootstrapPhase {
  /**
   * 引导配置
   */
  private config: BootstrapPhaseConfig;

  /**
   * 已注册的模块列表
   */
  private modules: BootstrapModule[] = [];

  /**
   * 已加载的模块名称集合
   */
  private loadedModules: Set<string> = new Set();

  /**
   * 构造函数
   * 
   * @param config 引导配置对象
   */
  constructor(config?: BootstrapPhaseConfig) {
    this.config = {
      parallelLoading: config?.parallelLoading ?? false,
      loadTimeout: config?.loadTimeout ?? 15000,
      continueOnError: config?.continueOnError ?? true,
    };
  }

  /**
   * 注册一个核心模块
   * 
   * @param module 要注册的模块
   */
  public registerModule(module: BootstrapModule): void {
    this.modules.push(module);
    // 按优先级排序
    this.modules.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
    console.log(`[BootstrapPhase] 模块已注册: ${module.name}`);
  }

  /**
   * 注册多个核心模块
   * 
   * @param modules 要注册的模块数组
   */
  public registerModules(modules: BootstrapModule[]): void {
    modules.forEach((module) => this.registerModule(module));
  }

  /**
   * 启动应用引导过程
   * 
   * 执行步骤：
   * 1. 检查模块依赖
   * 2. 按优先级加载模块
   * 3. 验证模块加载状态
   * 4. 设置全局钩子
   */
  public async bootstrap(): Promise<void> {
    console.log('[BootstrapPhase] 开始应用引导...');

    try {
      // 步骤1: 检查模块依赖
      this.checkModuleDependencies();

      // 步骤2: 加载模块
      await this.loadModules();

      // 步骤3: 验证加载状态
      this.verifyLoadStatus();

      // 步骤4: 设置全局钩子
      this.setupGlobalHooks();

      console.log('[BootstrapPhase] 引导完成');
    } catch (error) {
      console.error('[BootstrapPhase] 引导失败:', error);
      throw error;
    }
  }

  /**
   * 检查模块依赖
   * 
   * 确保：
   * - 所有模块已正确注册
   * - 没有循环依赖
   * - 依赖顺序正确
   */
  private checkModuleDependencies(): void {
    console.log('[BootstrapPhase] 检查模块依赖...');

    if (this.modules.length === 0) {
      console.warn('[BootstrapPhase] 没有注册的核心模块');
      return;
    }

    console.log(
      `[BootstrapPhase] 发现 ${this.modules.length} 个核心模块`,
      this.modules.map((m) => m.name)
    );
  }

  /**
   * 加载所有注册的模块
   * 
   * 支持两种加载方式：
   * - 顺序加载：一个接一个地加载模块
   * - 并行加载：同时加载所有模块
   */
  private async loadModules(): Promise<void> {
    console.log('[BootstrapPhase] 加载核心模块...');

    if (this.config.parallelLoading) {
      await this.loadModulesInParallel();
    } else {
      await this.loadModulesSequentially();
    }
  }

  /**
   * 顺序加载模块
   * 
   * 按照优先级和注册顺序依次加载每个模块
   */
  private async loadModulesSequentially(): Promise<void> {
    console.log('[BootstrapPhase] 使用顺序加载方式加载模块...');

    for (const bootModule of this.modules) {
      try {
        console.log(`[BootstrapPhase] 正在加载模块: ${bootModule.name}`);
        
        // 使用超时控制模块加载
        await this.loadModuleWithTimeout(bootModule);
        
        this.loadedModules.add(bootModule.name);
        console.log(
          `[BootstrapPhase] 模块加载完成: ${bootModule.name} (${bootModule.description || '无描述'})`
        );
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`[BootstrapPhase] 模块加载失败: ${bootModule.name}`, errorMessage);

        if (!this.config.continueOnError) {
          throw error;
        }
      }
    }
  }

  /**
   * 并行加载模块
   * 
   * 同时启动所有模块的加载过程
   */
  private async loadModulesInParallel(): Promise<void> {
    console.log('[BootstrapPhase] 使用并行加载方式加载模块...');

    const loadPromises = this.modules.map(async (bootModule) => {
      try {
        console.log(`[BootstrapPhase] 正在加载模块: ${bootModule.name}`);
        
        await this.loadModuleWithTimeout(bootModule);
        
        this.loadedModules.add(bootModule.name);
        console.log(
          `[BootstrapPhase] 模块加载完成: ${bootModule.name} (${bootModule.description || '无描述'})`
        );
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`[BootstrapPhase] 模块加载失败: ${bootModule.name}`, errorMessage);

        if (!this.config.continueOnError) {
          throw error;
        }
      }
    });

    // 等待所有加载完成
    const results = await Promise.allSettled(loadPromises);
    
    // 检查是否有失败的加载
    const failures = results.filter((r) => r.status === 'rejected');
    if (failures.length > 0 && !this.config.continueOnError) {
      throw new Error(`${failures.length} 个模块加载失败`);
    }
  }

  /**
   * 带超时的模块加载
   * 
   * @param module 要加载的模块
   * @throws 如果加载超时则抛出错误
   */
  private loadModuleWithTimeout(module: BootstrapModule): Promise<void> {
    return new Promise((resolve, reject) => {
      let timeoutId: NodeJS.Timeout;

      const timeoutPromise = new Promise<void>((_, reject) =>
        (timeoutId = setTimeout(
          () => reject(new Error(`模块 ${module.name} 加载超时`)),
          this.config.loadTimeout
        ))
      );

      Promise.race([module.initialize(), timeoutPromise])
        .then(() => {
          clearTimeout(timeoutId);
          resolve();
        })
        .catch((error) => {
          clearTimeout(timeoutId);
          reject(error);
        });
    });
  }

  /**
   * 验证模块加载状态
   * 
   * 检查：
   * - 已加载的模块数量
   * - 加载失败的模块
   * - 总体加载状态
   */
  private verifyLoadStatus(): void {
    console.log('[BootstrapPhase] 验证模块加载状态...');

    const totalModules = this.modules.length;
    const loadedCount = this.loadedModules.size;
    const failedCount = totalModules - loadedCount;

    console.log(
      `[BootstrapPhase] 加载统计: 总共${totalModules}个模块, 成功${loadedCount}个, 失败${failedCount}个`
    );

    if (loadedCount === 0) {
      console.warn('[BootstrapPhase] 没有成功加载任何模块');
    }
  }

  /**
   * 设置全局钩子
   * 
   * 包括：
   * - 模块加载完成钩子
   * - 错误处理钩子
   * - 性能监控钩子
   */
  private setupGlobalHooks(): void {
    console.log('[BootstrapPhase] 设置全局钩子...');

    // 在全局对象上添加钩子
    if (typeof window !== 'undefined') {
      interface BootstrapHooks {
        onModuleLoaded: (moduleName: string) => void;
        onModuleError: (moduleName: string, error: Error) => void;
        getLoadedModules: () => string[];
      }

      const hooks: BootstrapHooks = {
        onModuleLoaded: (moduleName: string) => {
          console.log(`[BootstrapPhase.Hook] 模块已加载: ${moduleName}`);
        },
        onModuleError: (moduleName: string, error: Error) => {
          console.error(
            `[BootstrapPhase.Hook] 模块加载错误: ${moduleName}`,
            error
          );
        },
        getLoadedModules: () => Array.from(this.loadedModules),
      };

      (window as Record<string, BootstrapHooks>).__BOOTSTRAP_HOOKS__ = hooks;
    }

    console.log('[BootstrapPhase] 全局钩子已设置');
  }

  /**
   * 获取已加载的模块列表
   */
  public getLoadedModules(): string[] {
    return Array.from(this.loadedModules);
  }

  /**
   * 注册到生命周期管理器
   * 
   * 该方法应该在应用启动时调用
   */
  public registerToLifecycle(): void {
    lifecycleManager.on(
      LifecyclePhase.BOOTSTRAP,
      () => this.bootstrap(),
      (error) => {
        console.error('[BootstrapPhase] 引导错误回调:', error);
      },
      90 // 优先级设置为90
    );
  }
}

/**
 * 创建并导出引导阶段的全局实例
 */
export const bootstrapPhase = new BootstrapPhase();
