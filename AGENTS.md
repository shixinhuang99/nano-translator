# Nano Translator Development Guide

## Project Overview

Nano Translator 是一个基于 Chrome 内置 AI（Translator and Language Detector APIs）的划词翻译 Chrome 插件。该项目利用浏览器原生的 AI 模型进行文本检测和翻译，无需依赖外部服务或用户下载额外模型。

仅供个人在 Chrome 开发者模式中使用，不上架应用商店。

## Tech Stack

- **Frontend Framework**: React 18.3.1 + TypeScript
- **Build Tool**: Vite 7.1.3
- **Styling**: Tailwind CSS + Radix UI components
- **Package Manager**: pnpm
- **Code Quality**: Biome
- **Task Runner**: Just

## Chrome Translator and Language Detector APIs

该项目核心使用的是 Chrome 新增的两个 Web API：

### 1. Language Detector API

用于检测文本的语言。

**基本使用**:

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
- 最小文本长度建议 20+ 字符以获得准确检测

### 2. Translator API

用于进行文本翻译。

**基本使用**:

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
- 支持 AbortController 取消操作

### 3. 通用模式

两个 API 都支持以下操作：

**检查可用性**:

```typescript
const availability = await LanguageDetector.availability({
  expectedInputLanguages: ["en", "zh"],
});

const availability = await Translator.availability({
  sourceLanguage: "en",
  targetLanguage: "zh",
});
// 返回值: "available" | "downloadable" | "downloading" | "unavailable"
```

**取消和销毁**:

```typescript
const controller = new AbortController();
const detector = await LanguageDetector.create({
  signal: controller.signal,
});
controller.abort(); // 取消操作

detector.destroy(); // 销毁实例并释放资源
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

## Important Considerations

### Browser Support & Availability

- 这些 API 目前仅在支持本地 AI 模型的浏览器中可用
- 必须检查 `availability()` 返回值处理不同情况：
  - `available`: 可立即使用
  - `downloadable`: 需要下载模型，通常是首次使用时
  - `downloading`: 正在下载中，需要等待
  - `unavailable`: 不支持该语言组合

### Performance

- 避免为每个翻译操作创建新的 Translator/LanguageDetector 实例
- 考虑实例复用或缓存策略
- 监控内存使用，及时调用 `destroy()`

### Quota Management

- 某些浏览器实现可能限制每个时间周期内的操作数量
- 使用 `measureInputUsage()` 和 `inputQuota` 验证是否超额
- 在执行翻译前检查配额

## Development Commands

```bash
# 启动开发服务器
just run

# 代码格式化
just fmt

# 代码检查
just check
```
