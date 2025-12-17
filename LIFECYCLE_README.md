# 应用程序生命周期管理系统

## 快速开始

### 什么是生命周期管理系统？

生命周期管理系统是一个完整的框架，用于管理 Next.js 应用从初始化到卸载的整个过程。它将应用程序分为七个明确的生命周期阶段，每个阶段都有特定的职责和目标。

### 核心特性

- 🔄 **七个生命周期阶段** - 清晰的应用初始化流程
- 📡 **事件驱动架构** - 灵活的监听器注册机制
- ⚙️ **优先级控制** - 精细化的执行顺序管理
- 🛡️ **错误处理** - 完善的错误捕获和恢复机制
- 📊 **性能监控** - 内置的性能指标收集
- 💾 **状态管理** - 完整的状态记录和追踪

---

## 文件结构

```
app/
├── lifecycle/                  # 生命周期管理系统
│   ├── index.ts               # 主导出文件
│   ├── types.ts               # 类型定义
│   ├── manager.ts             # 核心管理器
│   └── phases/                # 各阶段实现
│       ├── init.ts            # 初始化阶段
│       ├── bootstrap.ts       # 引导阶段
│       ├── mount.ts          # 挂载阶段
│       ├── ready.ts          # 就绪阶段
│       ├── running.ts        # 运行阶段
│       └── cleanup.ts        # 清理和卸载阶段
├── page.tsx                   # 主页面（演示组件）
├── layout.tsx                 # 根布局
└── globals.css               # 全局样式
```

---

## 生命周期阶段

### 1. INIT（初始化）
```
职责：
  • 检测运行环境
  • 加载全局配置
  • 初始化基础工具
  • 预分配资源

输出：
  • 全局配置对象
  • 全局资源对象
```

### 2. BOOTSTRAP（引导）
```
职责：
  • 注册和加载核心模块
  • 验证模块依赖关系
  • 设置全局钩子

支持：
  • 顺序加载（默认）
  • 并行加载
```

### 3. MOUNT（挂载）
```
职责：
  • 准备 DOM 环境
  • 挂载根组件
  • 初始化样式
  • 绑定事件监听器
```

### 4. READY（就绪）
```
职责：
  • 验证应用状态
  • 加载初始数据
  • 启用用户交互
  • 收集性能指标
```

### 5. RUNNING（运行）
```
职责：
  • 初始化事件处理
  • 启动监控系统
  • 处理用户交互
  • 心跳检测
```

### 6. CLEANUP（清理）
```
职责：
  • 停止应用运行
  • 保存应用状态
  • 清理缓存和存储
  • 释放资源
```

### 7. UNMOUNT（卸载）
```
职责：
  • 执行最终清理
  • 清理 DOM 结构
  • 重置管理器
  • 完成卸载
```

---

## 使用指南

### 基础用法

#### 1. 在 React 组件中初始化

```typescript
'use client';

import { useEffect } from 'react';
import {
  initializeLifecycleSystem,
  startApplication,
  stopApplication,
} from '@/app/lifecycle';

export default function App() {
  useEffect(() => {
    // 初始化系统
    initializeLifecycleSystem();

    // 启动应用
    startApplication();

    // 清理
    return async () => {
      await stopApplication();
    };
  }, []);

  return <div>应用内容</div>;
}
```

#### 2. 注册自定义监听器

```typescript
import { LifecyclePhase, onLifecyclePhase } from '@/app/lifecycle';

// 在就绪阶段之后执行
onLifecyclePhase(
  LifecyclePhase.READY,
  async () => {
    console.log('应用已就绪');
    // 执行初始化逻辑
  },
  (error) => {
    console.error('就绪阶段出错:', error);
  },
  50 // 优先级
);
```

#### 3. 注册模块

```typescript
import { bootstrapPhase } from '@/app/lifecycle';

bootstrapPhase.registerModule({
  name: 'my-module',
  description: '我的模块',
  priority: 100,
  initialize: async () => {
    // 初始化代码
  },
});
```

#### 4. 获取生命周期状态

```typescript
import { getLifecycleStatus } from '@/app/lifecycle';

const status = getLifecycleStatus();
console.log(status);
/*
{
  managerState: {...},
  phaseHistory: [...],
  runningStats: {...},
  cleanupStats: {...},
  isReady: true,
  isInitialized: true
}
*/
```

---

## API 参考

### 导出函数

```typescript
// 初始化系统
initializeLifecycleSystem(): void

// 启动应用
startApplication(): Promise<void>

// 停止应用
stopApplication(): Promise<void>

// 获取状态
getLifecycleStatus(): object

// 注册监听器
onLifecyclePhase(
  phase: LifecyclePhase,
  callback: () => void | Promise<void>,
  errorCallback?: (error: Error) => void | Promise<void>,
  priority?: number
): string

// 移除监听器
offLifecyclePhase(phase: LifecyclePhase, listenerId: string): boolean
```

### 导出对象和类

```typescript
// 管理器实例
lifecycleManager: LifecycleManager

// 各阶段实例
initPhase: InitPhase
bootstrapPhase: BootstrapPhase
mountPhase: MountPhase
readyPhase: ReadyPhase
runningPhase: RunningPhase
cleanupPhase: CleanupPhase

// 枚举
enum LifecyclePhase {
  INIT = 'INIT',
  BOOTSTRAP = 'BOOTSTRAP',
  MOUNT = 'MOUNT',
  READY = 'READY',
  RUNNING = 'RUNNING',
  CLEANUP = 'CLEANUP',
  UNMOUNT = 'UNMOUNT',
}
```

---

## 最佳实践

### 1. 及时注册监听器

```typescript
// ✓ 好的做法
initializeLifecycleSystem();
onLifecyclePhase(LifecyclePhase.READY, handleReady);
await startApplication();

// ✗ 不好的做法
await startApplication();
// 此时可能已经错过了事件
onLifecyclePhase(LifecyclePhase.READY, handleReady);
```

### 2. 使用优先级

```typescript
// API 初始化优先级高
onLifecyclePhase(
  LifecyclePhase.BOOTSTRAP,
  initAPI,
  undefined,
  100 // 高优先级
);

// UI 初始化优先级较低
onLifecyclePhase(
  LifecyclePhase.BOOTSTRAP,
  initUI,
  undefined,
  50 // 低优先级
);
```

### 3. 实现错误处理

```typescript
onLifecyclePhase(
  LifecyclePhase.READY,
  async () => {
    // 主要逻辑
  },
  (error) => {
    // 错误处理
    console.error('错误:', error);
    // 上报到监控系统
  }
);
```

### 4. 避免长时间操作

```typescript
// ✓ 好的做法 - 启动异步任务
onLifecyclePhase(LifecyclePhase.READY, async () => {
  // 启动后台任务，不阻塞
  queueBackgroundTask(() => performLongOperation());
});

// ✗ 不好的做法 - 阻塞其他监听器
onLifecyclePhase(LifecyclePhase.READY, async () => {
  // 这会导致其他监听器延迟执行
  await performLongOperation();
});
```

### 5. 正确清理资源

```typescript
onLifecyclePhase(
  LifecyclePhase.CLEANUP,
  async () => {
    // 关闭连接
    await closeConnections();
    // 清理缓存
    clearCache();
    // 停止监听
    stopEventListening();
  }
);
```

---

## 常见问题

### Q: 生命周期顺序能改变吗？
A: 不能。阶段顺序是固定的：`INIT → BOOTSTRAP → MOUNT → READY → RUNNING`

但可以通过优先级控制同一阶段内的监听器执行顺序。

### Q: 如果某个阶段失败会怎样？
A: 
- 默认情况下，失败的监听器会执行其错误处理回调
- 其他监听器继续执行
- 可以配置 `stopOnError: true` 来在第一个错误时停止

### Q: 能在运行时添加模块吗？
A: 可以，但推荐在启动前完成所有注册。

```typescript
bootstrapPhase.registerModule(newModule);
```

### Q: 如何调试？
A: 启用调试日志：

```typescript
import { lifecycleManager } from '@/app/lifecycle';

lifecycleManager.config.enableDebugLogging = true;
```

或设置环境变量 `NODE_ENV=development`。

### Q: SSR 环境支持吗？
A: 支持。系统会自动检测环境并跳过不适用的操作。

### Q: 能跳过某个阶段吗？
A: 不能跳过，但可以在监听器中什么都不做。

### Q: 怎样重新初始化？
A: 调用 `reset()` 然后重新启动：

```typescript
import { lifecycleManager, startApplication } from '@/app/lifecycle';

lifecycleManager.reset();
initializeLifecycleSystem();
await startApplication();
```

---

## 监控和性能

### 获取运行统计

```typescript
import { runningPhase } from '@/app/lifecycle';

const stats = runningPhase.getStatistics();
console.log({
  uptime: stats.uptime,           // 运行时长
  eventsProcessed: stats.eventsProcessed,  // 处理的事件数
  errorsEncountered: stats.errorsEncountered, // 错误数
});
```

### 获取清理统计

```typescript
import { cleanupPhase } from '@/app/lifecycle';

const stats = cleanupPhase.getStatistics();
console.log({
  freedMemory: stats.freedMemory,  // 释放的内存
  removedListeners: stats.removedListeners, // 移除的监听器
  clearedCacheItems: stats.clearedCacheItems, // 清理的缓存项
  cleanupDuration: stats.cleanupDuration, // 清理耗时
});
```

### 性能指标

```typescript
import { getLifecycleStatus } from '@/app/lifecycle';

const status = getLifecycleStatus();
const metrics = status.managerState.completedPhases;

metrics.forEach(phase => {
  const duration = phase.endTime! - phase.startTime;
  console.log(`${phase.phase}: ${duration}ms`);
});
```

---

## 完整示例

```typescript
'use client';

import { useEffect, useState } from 'react';
import {
  initializeLifecycleSystem,
  startApplication,
  stopApplication,
  getLifecycleStatus,
  LifecyclePhase,
  onLifecyclePhase,
} from '@/app/lifecycle';

export default function App() {
  const [status, setStatus] = useState('初始化中...');

  useEffect(() => {
    const run = async () => {
      try {
        // 初始化系统
        initializeLifecycleSystem();

        // 注册自定义监听器
        onLifecyclePhase(
          LifecyclePhase.READY,
          () => {
            setStatus('应用已就绪');
          }
        );

        // 启动应用
        await startApplication();

        // 获取状态
        const lifecycleStatus = getLifecycleStatus();
        console.log(lifecycleStatus);
      } catch (error) {
        setStatus(`错误: ${error}`);
      }
    };

    run();

    // 清理
    return async () => {
      await stopApplication();
    };
  }, []);

  return (
    <div>
      <h1>应用程序生命周期管理</h1>
      <p>状态: {status}</p>
    </div>
  );
}
```

---

## 文档

详细的文档请查看 [LIFECYCLE_DOCUMENTATION.md](./LIFECYCLE_DOCUMENTATION.md)

该文档包含：
- 系统架构详解
- 每个生命周期阶段的详细说明
- 核心模块的 API 参考
- 高级用法和最佳实践
- 常见问题解答

---

## 开发

### 启用调试模式

```bash
NODE_ENV=development npm run dev
```

### 查看日志

生命周期系统会在开发环境中输出详细的日志：

```
[LifecycleManager ...] 生命周期管理器已初始化
[LifecycleManager ...] 开始执行生命周期阶段: INIT
[InitPhase] 开始应用初始化...
...
```

---

## 许可证

MIT

---

## 贡献

欢迎提交 Issue 和 Pull Request！

---

## 支持

如有问题，请：
1. 查看文档 [LIFECYCLE_DOCUMENTATION.md](./LIFECYCLE_DOCUMENTATION.md)
2. 查看示例代码 [app/page.tsx](./app/page.tsx)
3. 提交 Issue

---

**祝您使用愉快！** 🎉
