# Nano Translator Development Guide

## 开发规则

- **代码修改后不要自动运行构建命令** - 修改代码后不要执行 `pnpm build`、`pnpm install` 等构建/安装命令，由开发者手动处理
- **lucide-react icon 导入** - 从 lucide-react 导入 icon 时使用 `xxxIcon` 命名（如 `CopyIcon`、`ArrowRightLeftIcon`），而不是短名称（如 `Copy`、`ArrowRightLeft`）

## Project Overview

Nano Translator 是一个基于 Chrome 内置 AI（Translator and Language Detector APIs）的划词翻译 Chrome 插件。该项目利用浏览器原生的 AI 模型进行文本检测和翻译，无需依赖外部服务或用户下载额外模型。

仅供个人在 Chrome 开发者模式中使用，不上架应用商店。

## Tech Stack

- **Frontend Framework**: React 18 + TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS
- **Package Manager**: pnpm
- **Code Quality**: Biome

## Chrome Translator and Language Detector APIs

### 1. Language Detector API

用于检测文本的语言。

```typescript
const detector = await LanguageDetector.create({
  expectedInputLanguages: ["en", "zh"],
});

const results = await detector.detect(text);
// results: Array<{ detectedLanguage: string; confidence: number }>
```

**关键特性**:

- 返回置信度评分 (0-1)，最后一个结果总是代表 "und"（未确定）
- 支持 AbortController 取消操作
- 调用 `destroy()` 释放资源
- 支持下载进度监控

### 2. Translator API

用于进行文本翻译。

```typescript
const translator = await Translator.create({
  sourceLanguage: "en",
  targetLanguage: "zh",
});

const translation = await translator.translate(text);
// 也支持流式翻译：translator.translateStreaming(text)
```

**关键特性**:

- 支持流式翻译（`translateStreaming()`）处理大文本
- 支持配置检查（`availability()`）：downloadable、downloading、available、unavailable
- 支持模型下载监控
- 支持配额管理（`inputQuota`、`measureInputUsage()`）

### 3. 常用操作

**检查可用性**:

```typescript
const availability = await Translator.availability({
  sourceLanguage: "en",
  targetLanguage: "zh",
});
// 返回值: "available" | "downloadable" | "downloading" | "unavailable"
```

**监控下载进度**:

```typescript
await Translator.create({
  sourceLanguage: "en",
  targetLanguage: "zh",
  monitor(monitor) {
    monitor.addEventListener("downloadprogress", (e) => {
      console.log(`Downloaded ${Math.floor(e.loaded * 100)}%`);
    });
  },
});
```

**释放资源**:

```typescript
translator.destroy(); // 销毁实例释放资源
detector.destroy();
```

## 快速开始

### 1. 构建扩展

```bash
pnpm install
pnpm build
```

### 2. 加载到 Chrome

1. 打开 Chrome，访问 `chrome://extensions/`
2. 右上角启用"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择项目的 `dist` 文件夹
5. 完成！工具栏会出现扩展图标

### 3. 测试功能

#### 方式 A：Popup 翻译

1. 点击工具栏上的扩展图标
2. 输入英文：`Hello, world!`
3. 点击"Translate"按钮
4. 看到中文翻译结果

**注意**：首次翻译需要下载 AI 模型（3-5 分钟），请耐心等待。

#### 方式 B：划词翻译

1. 打开任何英文网站（Google、Wikipedia 等）
2. 用鼠标选中一段英文文本
3. 选中文本右下角出现小图标 ▼
4. 点击图标，弹出翻译面板
5. 点击"Translate"按钮看到翻译结果

## 支持的语言

| 代码 | 语言                 |
| ---- | -------------------- |
| en   | English (英文)       |
| zh   | 中文                 |
| ja   | 日本語 (日文)        |
| ko   | 한국어 (韩文)        |
| es   | Español (西班牙文)   |
| fr   | Français (法文)      |
| de   | Deutsch (德文)       |
| ru   | Русский (俄文)       |
| pt   | Português (葡萄牙文) |
| ar   | العربية (阿拉伯文)   |

## 调试指南

### Popup 调试

1. 点击扩展图标打开 Popup
2. 右键点击 Popup 窗口，选择"检查"
3. 在 DevTools 的 Console 标签查看错误信息

### Content Script 调试

1. 在任意网页上按 F12 打开 DevTools
2. 查看 Console 标签
3. 应该看到：`[Nano Translator] Content script loaded`

### Service Worker 调试

1. 打开 `chrome://extensions/`
2. 在 Nano Translator 扩展下点击"Service Worker"
3. 在打开的 DevTools 中查看 Console 日志

## 常见问题

### Q: 翻译没有反应？

A:

- 首次翻译需要下载 AI 模型（5-10 分钟）
- 打开 DevTools 查看 Console 中的错误信息
- 确保 Chrome 版本足够新且支持这些 API

### Q: 划词后没有出现翻译图标？

A:

- 某些网站（如 Chrome Web Store）禁止扩展运行
- 尝试在其他网站划词
- 查看 Console 中是否有错误信息

### Q: 代码改动后不生效？

A:

1. 运行 `pnpm build` 重新构建
2. 打开 `chrome://extensions/`
3. 找到 Nano Translator，点击刷新按钮（循环箭头）

### Q: 某个语言对返回 "unavailable"？

A:

- 该语言对可能在你的 Chrome 版本中不支持
- 或者需要下载相应的模型
- 尝试其他语言组合或升级 Chrome 版本

## 关键实现细节

### 消息传递

Popup 和 Content Script 通过 `chrome.runtime.sendMessage()` 向 Service Worker 发送翻译请求：

```typescript
chrome.runtime.sendMessage(
  {
    type: "TRANSLATE",
    text: sourceText,
    sourceLanguage: "en",
    targetLanguage: "zh",
  },
  (response) => {
    if (response?.error) {
      console.error(response.error);
    } else if (response?.result) {
      console.log(response.result);
    }
  },
);
```

### 正确使用 API

根据 MDN 官方文档，直接使用全局的 `Translator` 和 `LanguageDetector` 类：

```typescript
// ✅ 正确方式
const translator = await Translator.create({
  sourceLanguage: 'en',
  targetLanguage: 'zh',
});
const result = await translator.translate(text);
translator.destroy();

// ❌ 错误方式 - 不要这样做
const translator = await (window as any).ai?.translator?.create?.({...});
```

### 资源管理

始终在 finally 块中销毁实例：

```typescript
const translator = await Translator.create({...});
try {
  return await translator.translate(text);
} finally {
  translator.destroy();
}
```

## 性能优化

1. **检查可用性后再创建实例** - 避免创建不可用的实例
2. **及时销毁实例** - 释放内存和资源
3. **使用流式翻译** - 处理大文本时使用 `translateStreaming()`
4. **缓存翻译结果** - 避免重复翻译相同文本

## 浏览器兼容性

- 仅支持 Chrome 及基于 Chromium 的浏览器
- 需要相对较新的 Chrome 版本（支持本地 AI 模型）
- 用户可能需要首次使用时下载 AI 模型

## 开发命令

```bash
# 安装依赖
pnpm i

# 构建扩展
pnpm build

# 代码格式化
just fmt

# 代码检查
just check
```

## 如何查看日志

### Popup 日志

1. 点击扩展图标打开 Popup
2. 右键 → "检查" → Console 标签

### Content Script 日志

1. 任意网页按 F12
2. Console 标签查看

### Service Worker 日志

1. `chrome://extensions/`
2. Nano Translator → "Service Worker" 链接
3. 在打开的 DevTools 中查看 Console

## 参考资源

- [MDN: Translator and Language Detector APIs](https://developer.mozilla.org/en-US/docs/Web/API/Translator_and_Language_Detector_APIs)
- [MDN: Using the APIs](https://developer.mozilla.org/en-US/docs/Web/API/Translator_and_Language_Detector_APIs/Using)
