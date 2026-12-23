# 更新记录

## v1.0.0 — 2026-12-23

首个公开版本。

### 功能

- 内置 385 道题、8 个章节，支持章节练习、全部练习、测验
- 错题本、收藏、题目搜索（按题型 / 范围）、答题卡、复盘
- 背题 / 练习模式切换、提交前未作答提醒、每页题数、乱序页重洗
- 主题：界面底色、纸纹、强调色、按钮 / 面板圆角
- 背景图：多图列表、显示效果（填充、透明度、模糊、亮度、饱和度）
- 设置搜索、按键自定义
- 数据备份：导入 / 导出 JSON（不包含背景图片文件）
- 题库外置，可在设置里选择新的 JSON 直接更新，并提示新增 / 删除 / 同 id 内容变化
- 两套运行版本：HTML 网页版、Windows 便携 EXE 版

### 数据位置

- EXE 版：`data/state.json`（进度与设置）、`data/question-bank.json`（题库）、`backgrounds/`（背景图），都在 exe 同级目录
- HTML 版：进度与设置存于当前浏览器 localStorage，题库为同级的 `data/question-bank.js`

### 下载

- `csquiz-1.0.0.exe` — Windows 10 / 11 x64 便携版（单文件，首次启动在 exe 旁生成 data / backgrounds）
- `csquiz-html-v1.0.0.zip` — HTML 网页版（解压后双击 `计概刷题.html`，用 Edge / Chrome 打开）
