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
1. 前往本仓库的 [Releases](../../releases) 页面下载最新的 ZIP 压缩包（或直接下载 `main.js` 与 `manifest.json`）。
2. 将解压后的 `git-zh-cn` 文件夹（或上述两个文件）放入你的 Obsidian 仓库目录下的 `.obsidian/plugins/` 文件夹中。
3. 回到 Obsidian 的 **第三方插件** 页面，点击刷新按钮，找到并启用 **Git Simplified Chinese**。

*(注：已在 Windows 环境下基于 Obsidian 1.15.1 和 Git 2.44.0 测试通过。)*

## 🚀 使用说明

* **打开中文侧栏**：按下 `Ctrl + P`（macOS 为 `Cmd + P`）打开命令面板，搜索并选择 `Git: 打开源代码管理侧栏`。
* **查看中文设置**：进入 **设置 → Git** 即可浏览汉化后的配置项。
* **恢复英文界面**：在 **第三方插件** 列表中关闭 `Git Simplified Chinese`（保持原版 `Git` 开启）即可。

> 更多细节可参考[中文安装与使用说明](你的文档链接)。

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
2. **Manual Installation**: Download the ZIP file from [GitHub Releases](../../releases). Extract the `git-zh-cn` folder into your vault's `.obsidian/plugins/` directory (or place `main.js` and `manifest.json` directly into that folder), refresh the installed plugins list, and enable **Git Simplified Chinese**.

*Tested on Windows with Obsidian 1.15.1 and Git 2.44.0.*

### Usage
* Press `Ctrl+P` (`Cmd+P` on macOS) and select `Git: 打开源代码管理侧栏` to open the Source Control sidebar in Chinese.
* Open **Settings → Git** for translated settings. The commit menu, commands, and common notifications are also translated.
* To restore the English interface, turn off **Git Simplified Chinese** in Community plugins while leaving **Git** enabled.

---

## 🛠️ Build / 构建

Run the following command to create the Release files in `dist/` (embeds the two translation catalogs into `main.js`):

```bash
npm run build
