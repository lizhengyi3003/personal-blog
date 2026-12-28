# 个人博客 Git 实践 · 自述

| 项目 | 内容 |
| --- | --- |
| 姓名 | 李峥熠 |
| 学号 | 202500309 |
| 学校 | 四川农业大学 |
| 专业班级 | 计算机科学与技术，计算机202506 |
| GitHub 用户名 | [lizhengyi3003](https://github.com/lizhengyi3003) |
| 仓库地址 | [https://github.com/lizhengyi3003/personal-blog](https://github.com/lizhengyi3003/personal-blog) |
| 博客地址 | [https://feichuan.ltd](https://feichuan.ltd/) |
| 生成网页所用大模型及工具 | OpenAI Codex |

## 博客包含的板块

以前介绍飞船工作台时，我得先找安装包的下载页。介绍 DSH 插件市场时，直接发在线地址就够了。我想把这些入口放在一起，以后只要发一个博客链接，大家就能按自己的需要找到演示、下载和源码。

我用 OpenAI Codex 辅助生成网页初稿，后续也用它修改 Astro 组件、调整飞船动画和编写交互检查脚本。首页用「飞船」这个网名介绍我平时做的 Windows 工具、Web 应用和计算机视觉实验。

- **[项目精选](https://feichuan.ltd/#work)** 收录飞船工作台、DSH 插件市场、临澜港视觉分析台、涉农信贷风控系统、ResNeXt 图像分类和 ACU 工作室招新培训。每个项目都按用途标明了链接。
- **[技术随笔](https://feichuan.ltd/blog/)** 记录开发中遇到的问题。我写了[搭建博客的过程](https://feichuan.ltd/blog/starting-this-blog/)，也写了[插件同步中断后，旧目录为什么还能用](https://feichuan.ltd/blog/dsh-market-sync/)。
- **[关于飞船](https://feichuan.ltd/#about)** 介绍我做工具时关心的问题，并整理了数学建模实验、Obsidian 中文资源和 Railcraft 手册翻译。

## 我做的修改

从 2026 年 12 月 23 日建库到 12 月 27 日调整按钮交互，博客共有 14 次提交。下表按时间顺序列出每次提交的原始说明，点击提交编号可以查看对应的代码差异。

| 日期 | 提交 | 原始提交说明 | 我改了什么 |
| --- | --- | --- | --- |
| 12-23 | [`769cbb8`](https://github.com/lizhengyi3003/personal-blog/commit/769cbb8274d590d2d3f38125491ca7dbdbd8d7f3) | Build personal blog static site | 用 Astro 搭起首页、共用布局和 404 页面，设置 Git 忽略规则。 |
| 12-23 | [`2033403`](https://github.com/lizhengyi3003/personal-blog/commit/2033403608923d315793b33bc92a54df99c5d058) | Add blog pages and article | 增加随笔列表，写下第一篇建站记录。 |
| 12-23 | [`705c35c`](https://github.com/lizhengyi3003/personal-blog/commit/705c35ca3474bac0f03fe83cff0da5b5e21486e3) | Add GitHub Pages deployment workflow | 配置 GitHub Actions，在推送到主分支后自动构建并发布博客。 |
| 12-23 | [`7b27535`](https://github.com/lizhengyi3003/personal-blog/commit/7b27535eaaeca838c2ed15ad6974724d180d362d) | Configure custom domain | 用 `CNAME` 指定博客域名 `feichuan.ltd`。 |
| 12-23 | [`b641509`](https://github.com/lizhengyi3003/personal-blog/commit/b641509431eadecee459444c1c032b34b4b995f1) | Use verified project portfolio content | 换上飞船工作台、DSH 插件市场和临澜港视觉分析台的介绍与仓库链接。 |
| 12-23 | [`f98801e`](https://github.com/lizhengyi3003/personal-blog/commit/f98801eb2f12efcbbfb9c6df1e4fd4cee5fda1f6) | Polish profile and blog navigation | 重写个人介绍，让首页和随笔页都能跳到我的 GitHub 主页。 |
| 12-23 | [`1148b73`](https://github.com/lizhengyi3003/personal-blog/commit/1148b738581c2e0e7d1466c8c82af91b2f83e71a) | Add sitemap and document deployment | 添加站点地图，在 README 中记录部署方法。 |
| 12-23 | [`6d946b0`](https://github.com/lizhengyi3003/personal-blog/commit/6d946b0e5c3caba321e530254916dd24e34dff89) | Enhance portfolio content and add theme toggle | 补充项目内容，加入明暗主题切换按钮。 |
| 12-23 | [`30da1b1`](https://github.com/lizhengyi3003/personal-blog/commit/30da1b196acf075a3fa1e3d4c97b3d796202a020) | Reveal the full blog from the top left on theme changes and connect projects to their sources | 把随笔迁移到 Markdown，补齐项目链接，加入从左上角展开的换色动画。 |
| 12-23 | [`015f0bf`](https://github.com/lizhengyi3003/personal-blog/commit/015f0bfdaf126b1674ec8aefb3b370e6e65feb57) | Preserve theme preferences when browser storage is unavailable | 在浏览器限制本地存储时保留当前页面的主题选择。 |
| 12-23 | [`7f7abf5`](https://github.com/lizhengyi3003/personal-blog/commit/7f7abf5d38a471ec5c24f5b5d48572909f210902) | Animate the airship and reveal themes from the click position | 让飞船动起来，把换色动画的起点移到点击位置。 |
| 12-25 | [`f47ecca`](https://github.com/lizhengyi3003/personal-blog/commit/f47ecca4fe34242b892d58df17ae77f0dd3a7099) | Keep the airship orbit continuous and both palettes moving through theme changes | 同步昼夜两层插画，让两颗光点在切换主题时沿轨道连续运动。 |
| 12-25 | [`620e13b`](https://github.com/lizhengyi3003/personal-blog/commit/620e13b6e1c0bba8749a2a140423954178adc423) | Morph the sun into a crescent across the live theme reveal | 用 SVG 遮罩让太阳逐渐变成月牙。 |
| 12-27 | [`984a115`](https://github.com/lizhengyi3003/personal-blog/commit/984a115c853127e867411a4c9136d1f4266727c4) | Slide the theme selector and share button feedback across the blog | 给主题选择器加上滑块，统一全站按钮的悬停和按压效果。 |

## 本次作业用到的 Git 命令

| 命令 | 在这个项目中的用途 |
| --- | --- |
| `git init` | 初始化本地仓库，用 Git 管理博客源码和随笔。 |
| `git status` | 提交前确认哪些文件有改动，哪些已经暂存。 |
| `git add REPORT.md` | 单独暂存这份报告。 |
| `git diff --staged` | 在提交前逐行核对暂存的内容。 |
| `git commit` | 把一次修改和对应说明保存为一个版本。 |
| `git remote -v` | 核对 `origin` 指向的 GitHub 仓库。 |
| `git branch -vv` | 查看本地功能分支，以及 `main` 跟踪的远程分支。 |
| `git merge codex/seamless-airship-orbit` | 将修复光点轨道的分支合入 `main`。 |
| `git push origin main` | 推送主分支，触发 [GitHub Pages 发布工作流](.github/workflows/pages.yml)。 |
| `git log --oneline` | 按顺序查看提交，找到引入或修改某项功能的版本。 |
| `git reflog` | 回看本地分支切换和合并记录，确认光点轨道的修复是怎样合入主分支的。 |
| `git show 015f0bf` | 查看主题偏好修复的代码和测试改动。 |
| `git diff 7f7abf5 f47ecca` | 对比两个版本，查看光点轨道和主题切换的实现变化。 |

## 遇到的问题与解决

### 合并了功能分支，为什么提交历史里没有合并记录？

整理报告时，我在 `git log` 里找到了修复光点轨道的提交，却没看到单独的合并提交。用 `git reflog` 回看分支操作，才看到这次合并标记为 `Fast-forward`。当时 `main` 还停在 `7f7abf5`，功能分支从这里向前提交了一次。Git 直接把 `main` 指向了 `f47ecca`，所以历史里只多了一条修复记录。

### 浏览器不能保存设置时，怎样记住用户刚选的主题？

有些浏览器设置会限制对 `localStorage` 的读写。我把[主题切换组件](src/components/ThemeToggle.astro)改成先在当前页面的变量里记住选择，再尝试写入浏览器。即使保存失败，用户仍然可以切换主题，系统配色变化时也会优先保留这次选择。重新加载页面后，如果读不到已保存的偏好，就跟随系统配色。

### 切换主题时，怎样让飞船旁的光点继续移动？

换色波纹扫过插画需要一段时间。如果波纹一侧显示旧画面的静态快照，另一侧的光点还在移动，两边的位置就会错开。我让[飞船插画](src/components/Airship.astro)的昼夜两层共用相同的运动轨迹和周期，切换时两层继续播放。两颗光点每 32 秒绕行一圈，始终相隔半圈。[检查脚本](scripts/check-theme.js)会连续跟踪两圈，检查切换前后光点的位置和间距。

## 一句话反思

把「让飞船动起来」和「修复换色时的停顿」分开提交后，我只用一条 `git diff` 就能看清第二次究竟改了哪里。
