'use client';

/**
 * 首页组件 - 应用程序生命周期管理系统演示
 * 
 * 该页面展示了如何集成和使用生命周期管理系统
 * 包括初始化系统、注册监听器和启动应用的完整过程
 */

import { useEffect, useState } from 'react';
import {
  initializeLifecycleSystem,
  startApplication,
  stopApplication,
  getLifecycleStatus,
  LifecyclePhase,
  onLifecyclePhase,
} from '@/app/lifecycle';

/**
 * 生命周期状态接口
 */
interface LifecycleStatus {
  isInitialized: boolean;
  isReady: boolean;
  currentPhase: string;
  errorMessage?: string;
}

export default function Home() {
  // 生命周期状态
  const [lifecycleStatus, setLifecycleStatus] = useState<LifecycleStatus>({
    isInitialized: false,
    isReady: false,
    currentPhase: '未初始化',
  });

  // 消息日志
  const [logs, setLogs] = useState<string[]>([
    '[系统] 应用程序已加载',
    '[系统] 等待用户交互...',
  ]);

  // 添加日志消息
  const addLog = (message: string) => {
    setLogs((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] ${message}`,
    ]);
  };

  // 注册自定义监听器
  const registerCustomListeners = () => {
    // 初始化阶段监听器
    onLifecyclePhase(
      LifecyclePhase.INIT,
      () => {
        addLog('📍 进入初始化阶段');
      },
      (error) => {
        addLog(`❌ 初始化阶段失败: ${error.message}`);
      },
      100
    );

    // 引导阶段监听器
    onLifecyclePhase(
      LifecyclePhase.BOOTSTRAP,
      () => {
        addLog('📍 进入引导阶段');
      },
      (error) => {
        addLog(`❌ 引导阶段失败: ${error.message}`);
      },
      90
    );

    // 挂载阶段监听器
    onLifecyclePhase(
      LifecyclePhase.MOUNT,
      () => {
        addLog('📍 进入挂载阶段');
      },
      (error) => {
        addLog(`❌ 挂载阶段失败: ${error.message}`);
      },
      80
    );

    // 就绪阶段监听器
    onLifecyclePhase(
      LifecyclePhase.READY,
      () => {
        addLog('📍 进入就绪阶段');
        addLog('✅ 应用已就绪，准备好接受用户交互');
        setLifecycleStatus((prev) => ({
          ...prev,
          isReady: true,
          currentPhase: LifecyclePhase.READY,
        }));
      },
      (error) => {
        addLog(`❌ 就绪阶段失败: ${error.message}`);
      },
      70
    );

    // 运行阶段监听器
    onLifecyclePhase(
      LifecyclePhase.RUNNING,
      () => {
        addLog('📍 进入运行阶段');
        addLog('🚀 应用程序开始运行');
      },
      (error) => {
        addLog(`❌ 运行阶段失败: ${error.message}`);
      },
      60
    );
  };

  // 初始化生命周期系统
  useEffect(() => {
    const initializeApp = async () => {
      try {
        addLog('开始初始化应用生命周期系统...');

        // 初始化生命周期系统
        initializeLifecycleSystem();
        addLog('生命周期系统已初始化');

        // 注册自定义生命周期监听器
        registerCustomListeners();
        addLog('自定义监听器已注册');

        // 启动应用
        addLog('开始启动应用程序...');
        await startApplication();
        addLog('应用程序已启动');

        // 获取最终状态
        const status = getLifecycleStatus();
        setLifecycleStatus({
          isInitialized: status.isInitialized,
          isReady: status.isReady,
          currentPhase: status.managerState.currentPhase,
        });
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        addLog(`[错误] 初始化失败: ${errorMsg}`);
        setLifecycleStatus((prev) => ({
          ...prev,
          errorMessage: errorMsg,
        }));
      }
    };

    initializeApp();

    // 清理函数
    return () => {
      void stopApplication();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 处理重新初始化
  const handleReinitialize = async () => {
    setLogs([]);
    addLog('重新初始化应用...');
    
    try {
      // 停止当前应用
      await stopApplication();
      addLog('应用已停止');

      // 初始化新的应用
      initializeLifecycleSystem();
      addLog('生命周期系统已重新初始化');

      registerCustomListeners();
      addLog('自定义监听器已重新注册');

      await startApplication();
      addLog('应用程序已重新启动');

      const status = getLifecycleStatus();
      setLifecycleStatus({
        isInitialized: status.isInitialized,
        isReady: status.isReady,
        currentPhase: status.managerState.currentPhase,
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      addLog(`[错误] 重新初始化失败: ${errorMsg}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 标题部分 */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            应用程序生命周期管理系统
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            演示应用的初始化、启动和运行全过程
          </p>
        </div>

        {/* 状态卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* 初始化状态 */}
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-md">
            <div className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
              初始化状态
            </div>
            <div className="text-2xl font-bold">
              {lifecycleStatus.isInitialized ? (
                <span className="text-green-600">✓ 已初始化</span>
              ) : (
                <span className="text-yellow-600">⏳ 初始化中</span>
              )}
            </div>
          </div>

          {/* 就绪状态 */}
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-md">
            <div className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
              就绪状态
            </div>
            <div className="text-2xl font-bold">
              {lifecycleStatus.isReady ? (
                <span className="text-green-600">✓ 已就绪</span>
              ) : (
                <span className="text-yellow-600">⏳ 准备中</span>
              )}
            </div>
          </div>

          {/* 当前阶段 */}
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-md">
            <div className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
              当前阶段
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {lifecycleStatus.currentPhase}
            </div>
          </div>
        </div>

        {/* 错误显示 */}
        {lifecycleStatus.errorMessage && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-8">
            <div className="text-red-800 dark:text-red-300">
              <strong>错误:</strong> {lifecycleStatus.errorMessage}
            </div>
          </div>
        )}

        {/* 日志面板 */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              系统日志
            </h2>
            <button
              onClick={handleReinitialize}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              重新初始化
            </button>
          </div>

          {/* 日志列表 */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded p-4 h-96 overflow-y-auto font-mono text-sm">
            {logs.map((log, index) => (
              <div
                key={index}
                className={`py-1 ${
                  log.includes('✅')
                    ? 'text-green-600 dark:text-green-400'
                    : log.includes('❌')
                      ? 'text-red-600 dark:text-red-400'
                      : log.includes('📍')
                        ? 'text-blue-600 dark:text-blue-400'
                        : log.includes('[错误]')
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        </div>

        {/* 说明部分 */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-3">
            生命周期阶段说明
          </h3>
          <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
            <li>
              <strong>INIT:</strong> 初始化阶段 - 进行基础配置和资源分配
            </li>
            <li>
              <strong>BOOTSTRAP:</strong> 引导阶段 - 加载必要的全局依赖和核心模块
            </li>
            <li>
              <strong>MOUNT:</strong> 挂载阶段 - 组件挂载到DOM，界面开始渲染
            </li>
            <li>
              <strong>READY:</strong> 就绪阶段 - 应用完全初始化并准备好接收用户交互
            </li>
            <li>
              <strong>RUNNING:</strong> 运行阶段 - 处理用户交互和数据更新
            </li>
            <li>
              <strong>CLEANUP:</strong> 清理阶段 - 释放资源并执行清理操作
            </li>
            <li>
              <strong>UNMOUNT:</strong> 卸载阶段 - 组件从DOM中移除，应用停止运行
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
