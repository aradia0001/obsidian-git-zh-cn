# Git Simplified Chinese

**简体中文** | [English](#english)

为 Vinzent 开发的 [Obsidian Git](https://github.com/Vinzent03/obsidian-git) 插件提供简体中文界面汉化。

## ✨ 汉化范围

* **完整界面覆盖**：支持源代码管理侧栏、提交菜单、插件设置、命令面板以及常见通知提示。
* **原样保留内容**：文件名、分支名和提交说明（Commit Message）均按输入原文显示。
* **无侵入运行**：所有底层 Git 操作仍由原版插件独立处理，关闭本插件即可随时恢复英文界面。

## 📦 安装方法

> **前置要求**：使用前请确保已安装并启用原版 **Git** 插件（作者：Vinzent）。

### 方式一：社区插件市场（推荐）
1. 打开 Obsidian，进入 **设置 → 第三方插件**（关闭安全模式）。
2. 点击 **浏览**，搜索 `Git Simplified Chinese`。
3. 点击 **安装**，完成后点击 **启用**。

### 方式二：手动安装
1. 前往本仓库的 [Releases](https://github.com/aradia0001/obsidian-git-zh-cn/releases/latest) 页面下载最新的 ZIP 压缩包（或直接下载 `main.js` 与 `manifest.json`）。
2. 将解压后的 `git-zh-cn` 文件夹放入库的 `.obsidian/plugins/`。单独下载的两个文件放入 `.obsidian/plugins/git-zh-cn/`。
3. 回到 Obsidian 的 **第三方插件** 页面，点击刷新按钮，找到并启用 **Git Simplified Chinese**。

### 兼容性

已实测组合为 Windows 桌面版 **Obsidian 1.15.1** 和 Vinzent 的 **Git 2.44.0**。插件清单的最低版本是 Obsidian 1.13.0，其他版本组合未在本次发版中验证。原版 Git 更新界面后，新增或变更的文字可能暂时显示英文。

原版 Git 没安装或已安装但没启用时，插件会给出相应提示。启用原版 Git 后提示会消失。

## 🚀 使用说明

* **打开中文侧栏**：按下 `Ctrl + P`（macOS 为 `Cmd + P`）打开命令面板，搜索并选择 `Git: 打开源代码管理侧栏`。
* **查看中文设置**：进入 **设置 → Git** 即可浏览汉化后的配置项。
* **恢复英文界面**：在 **第三方插件** 列表中关闭 `Git Simplified Chinese`（保持原版 `Git` 开启）即可。

> 更多细节可参考[中文安装与使用说明](使用说明.md)。

---

<a id="english"></a>

## English

A companion plugin that translates the interface of Vinzent's [Obsidian Git](https://github.com/Vinzent03/obsidian-git) plugin into Simplified Chinese.

### Features
* **Comprehensive Coverage**: Translates the Source Control sidebar, commit menu, settings, command palette, and common notifications.
* **Original Content Preserved**: File names, branch names, and commit messages are displayed as entered.
* **Non-intrusive**: All Git operations are still handled by the original plugin.

### Installation

> **Prerequisite**: Install and enable **Git** by Vinzent first.

1. **Via Community Plugins**: Open Obsidian **Settings → Community plugins**, search for `Git Simplified Chinese`, install it, and turn it on.
2. **Manual Installation**: Download the ZIP file from [GitHub Releases](https://github.com/aradia0001/obsidian-git-zh-cn/releases/latest). Extract the `git-zh-cn` folder into your vault's `.obsidian/plugins/` directory (or place `main.js` and `manifest.json` in `.obsidian/plugins/git-zh-cn/`), refresh the installed plugins list, and enable **Git Simplified Chinese**.

### Compatibility

The tested combination is Windows desktop, **Obsidian 1.15.1**, and Vinzent’s **Git 2.44.0**. The manifest declares Obsidian 1.13.0 as its minimum. Labels added or changed by Git updates may stay in English until the translation is updated.

The companion shows a separate notice when Git is missing or disabled. The notice clears when Git is enabled.

### Usage
* Press `Ctrl+P` (`Cmd+P` on macOS) and select `Git: 打开源代码管理侧栏` to open the Source Control sidebar in Chinese.
* Open **Settings → Git** for translated settings. The commit menu, commands, and common notifications are also translated.
* To restore the English interface, turn off **Git Simplified Chinese** in Community plugins while leaving **Git** enabled.

---

## 🛠️ Build / 构建

Run `npm test` to check dependency notices, translated labels, data preservation, and English restoration. Run `npm run build` to generate the Release files in `dist/`.

先运行 `npm test` 检查依赖提示、中文界面及关闭后的英文恢复，再运行 `npm run build` 生成内嵌词表的发布附件。

```bash
npm test
npm run build
```

## AI development disclosure

This plugin was developed and tested by OpenAI Codex (AI), under the direction and maintenance of aradia0001.

本插件由 aradia0001 发起并维护，代码和测试由 OpenAI Codex（AI）完成。

## License / 许可证

[MIT](LICENSE), copyright aradia0001.
