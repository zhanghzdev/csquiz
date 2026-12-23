# 计概刷题

**仅适用于本校《计算机科学及智能技术概论》课程**的刷题工具（非通用计算机题库），内置 385 道题、8 个章节。灰白蓝纸感界面，支持章节练习、全部练习、测验、错题本、收藏、题目搜索、答题卡，以及主题、背景图、按键和题库更新等设置。

> 适用范围：题库内容与章节对应本校该课程的作业 / 考试范围，其他学校、专业或课程不一定适用；换课程时请以老师提供的题库为准，可通过设置里的“更新题库”替换。

本仓库是**源码**；可直接运行的安装包 / 压缩包在 [Releases](../../releases) 里下载。

## 下载使用

到 [Releases](../../releases) 下载最新版本：

| 版本 | 下载文件 | 适用平台 |
| --- | --- | --- |
| EXE 便携版 | `csquiz-1.0.0.exe` | Windows 10 / 11（x64） |
| HTML 网页版 | `csquiz-html-v1.0.0.zip` | Windows / macOS，Edge / Chrome |

### EXE 便携版

1. 把 `csquiz-1.0.0.exe` 放到一个可写的文件夹（桌面、文档等；不要放 `C:\Program Files`），双击运行。
2. 首次启动会自动在 exe 同级创建 `data/` 与 `backgrounds/`，并写入初始化存档。
3. 进度、设置保存在 `data/state.json`，背景图保存在 `backgrounds/`；整个文件夹可以直接拷走。
4. 程序未签名，Windows 首次运行可能提示“已保护你的电脑”：点“更多信息” → “仍要运行”。
5. 升级程序时只替换 exe，保留 `data/` 和 `backgrounds/`。

### HTML 网页版

1. 解压 `csquiz-html-v1.0.0.zip`，保持文件夹内结构不变：

   ```
   计概刷题-html-v1.0.0/
     计概刷题.html
     icon.png
     使用说明.txt
     data/
       question-bank.js
       question-bank.json
   ```

2. 双击 `计概刷题.html`，用 Edge / Chrome 打开。
3. 进度、设置保存在当前浏览器的本地存储（localStorage）；换浏览器或清除站点数据会丢失。
4. `data` 文件夹必须和 `计概刷题.html` 在同一级目录。

## 更新题库

**设置 → 数据 → 题库 → 更新题库 → 选择新的 `.json` 题库文件。**

> 后续加题、从学习通整理新题库的完整流程见 [docs/题库更新手册.md](docs/题库更新手册.md)。

- 选完会先和当前题库比较：新增 X 题、删除 Y 题、id 内容变化 Z 题；有删除或内容变化时需要点“仍然更新”确认。
- EXE 版选完直接写入 `data/question-bank.json` 和 `data/question-bank.js`，自动刷新。
- HTML 版选完还要点“保存到 data 文件夹”，在目录选择器里选中 html 同级的 `data`（或直接选 html 所在文件夹，程序会自动创建 `data`）。
- 也可以手动替换：EXE 版替换 `data/question-bank.json`；HTML 版替换 `data/question-bank.js`（内容为 `window.BANK = <json>;`）。推荐直接用设置里的“更新题库”。
- 题目按 `id` 关联历史记录：**旧题不要改 id**；删题后记录仍留在存档里但不再显示；同 id 换成另一道题会让旧记录套到新题上。更新题库不会清空答题记录。

## 数据与文件

| 内容 | HTML 网页版 | EXE 便携版 |
| --- | --- | --- |
| 进度 / 错题 / 收藏 / 设置 | 浏览器 localStorage | `data/state.json` |
| 题库 | `data/question-bank.js` | `data/question-bank.json`（优先）+ `data/question-bank.js` |
| 背景图 | 浏览器存储 / 你授权的文件夹 | `backgrounds/` |
| 备份 | 设置 → 数据 → 导入 / 导出 | 同左；不包含背景图片文件 |

- 网页版的进度不跟文件夹走；EXE 版的进度跟着 exe 所在文件夹走。
- 两个版本的数据互不互通；可以用“导出 / 导入”迁移进度与设置（JSON），背景图片文件需要手动拷贝。

## 从源码运行

需要 Node.js 18+ 和 pnpm。

```bash
pnpm install
pnpm start          # 开发模式启动 Electron 桌面版
```

也可以直接用 Edge / Chrome 打开根目录的 `计概刷题.html`（HTML 版依赖同级的 `data/question-bank.js`）。

### 重新打包

```bash
pnpm run pack:portable   # 便携单文件 exe → 发布/
pnpm run pack:dir        # 免安装目录版 → 发布/win-unpacked/
```

打包配置在 `package.json` 的 `build` 字段；默认题库来自 `data/question-bank.json` / `.js`，会打进 `resources/default-bank`，首次启动时复制到 exe 同级 `data/`。

### 目录结构

```
计概刷题.html        单文件前端（HTML/CSS/JS）
main.js              Electron 主进程
preload.js           数据 / 题库 / 背景图的文件读写桥接
data/                题库：question-bank.json（源）+ question-bank.js（网页版用）
icon.png / icon.ico  应用图标
启动.bat             开发用启动脚本（需先 pnpm install）
package.json         electron-builder 打包配置
```

## 常见问题

- **题库加载失败**：`data` 没和 html / exe 放在一起，或题库文件损坏。放到同级目录后刷新；失败页面也提供“选择题库文件”入口。
- **EXE 双击没反应 / 保存不了**：检查是否放在只读或无写权限的目录（例如 `C:\Program Files`）。
- **HTML 双击后打开方式不对**：右键 → 打开方式 → Edge / Chrome。
- **更新题库时提示选择文件夹**：必须选 html 同级的 `data` 文件夹（或 html 所在文件夹）。

## 许可证

[MIT](LICENSE) © 2026 zhanghzdev
