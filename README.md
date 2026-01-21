# Nano Translator

一个基于 Chrome 内置 AI 的划词翻译 Chrome 扩展。无需外部服务，所有翻译在浏览器本地进行。

## 快速开始

### 1. 构建

```bash
pnpm install
pnpm build
```

### 2. 加载到 Chrome

- 打开 `chrome://extensions/`
- 启用"开发者模式"
- 点击"加载已解压的扩展程序"
- 选择 `dist` 文件夹

### 3. 使用

**方式 A：点击图标翻译**

- 点击工具栏的 Nano Translator 图标
- 输入文本，选择语言，点击 Translate

**方式 B：划词翻译**

- 在网页上选中文本
- 点击出现的 ▼ 图标
- 在弹出面板中点击 Translate

## 功能

- ✨ Popup 翻译界面（类似谷歌翻译）
- 📝 划词翻译（选中文本自动显示翻译图标）
- 🌍 支持 10 种语言
- 🚀 本地离线翻译（使用 Chrome 内置 AI）
- ⚡ 快速响应（无网络延迟）

## 技术栈

- React 18.3.1 + TypeScript
- Vite 7.1.3
- Tailwind CSS
- Chrome Translator & Language Detector APIs

## 项目结构

```
src/
├── popup/           # 弹窗 UI
├── content-script/  # 网页划词脚本
├── background/      # Service Worker（翻译处理）
├── shared/          # 共享类型
└── types/           # TypeScript 定义

public/
├── manifest.json    # 扩展配置
├── popup.html
└── icons/           # 扩展图标
```

## 支持的语言

英文、中文、日文、韩文、西班牙文、法文、德文、俄文、葡萄牙文、阿拉伯文

## 调试

### Popup 错误

点击扩展图标 → 右键 → 检查 → Console

### 网页划词错误

网页 F12 → Console（应显示 `[Nano Translator] Content script loaded`）

### Service Worker 错误

`chrome://extensions/` → 点击 Nano Translator 下的 "Service Worker" → Console

## 常见问题

**Q: 翻译没反应？**

- 首次需要下载 AI 模型（5-10 分钟）

**Q: 看不到划词图标？**

- 某些网站禁止扩展运行，尝试其他网站

**Q: 代码改动后不生效？**

```bash
pnpm build
# 然后在 chrome://extensions/ 中点击 Nano Translator 的刷新按钮
```

## 详细文档

查看 `AGENTS.md` 获取：

- 完整的 API 使用说明
- 项目架构详解
- 性能优化建议
- 开发调试指南

## 仅供个人使用

本扩展仅供个人在 Chrome 开发者模式中使用，不上架应用商店。
