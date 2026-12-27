# 飞船的个人博客

[feichuan.ltd](https://feichuan.ltd/) 用 Astro 生成静态页面，包含个人介绍、项目索引和技术随笔。推送到 `main` 后，GitHub Actions 按 [发布工作流](.github/workflows/pages.yml) 构建并部署至 GitHub Pages。

## 本地运行

使用 Node.js 22 和 npm，在仓库根目录执行以下命令。

```powershell
npm ci
npm run dev
```

预览生产构建时先退出开发服务器，再运行以下命令。

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4366
```

## 更新内容

- 在 [项目数据](src/data/projects.ts) 中编辑项目介绍、图标、技术栈和公开链接。每个项目的第一条链接是主要入口。演示地址应实际打开核对，无法访问时优先提供公开仓库。
- 在 [随笔目录](src/content/blog/) 添加 Markdown 文件。文件名会成为 `/blog/文件名/` 的一部分。已有文章保持原文件名即可保留分享链接。
- 每篇文章开头填写 `title`、`summary`、`category` 和带引号的 `date`（如 `"2026-12-23"`）。可以参考[建站记录](src/content/blog/starting-this-blog.md)。首页展示最近三篇，随笔列表和 [sitemap.xml](https://feichuan.ltd/sitemap.xml) 随构建更新。

## 明暗主题

[共用布局](src/layouts/Base.astro) 在页面绘制前读取 `feichuan-theme`，首次访问使用系统配色。[切换按钮](src/components/ThemeToggle.astro) 使用 View Transitions 保留旧画面，从点击或触摸的位置揭开完整的新画面，键盘操作时从按钮中心展开。启用减少动态效果或浏览器不支持该 API 时直接换色。

[飞船插画](src/components/Airship.astro) 的两颗光点沿同一条闭合椭圆轨道匀速运行，每圈 32 秒，始终相隔半圈。昼夜两层 SVG 的动画同步播放。切换主题时，浏览器用两个实时图层显示波纹两侧的插画，让飞船、螺旋桨和光点继续运动。两层中的圆盘使用相同的遮罩动画，在太阳和月牙之间平滑过渡。启用减少动态效果时显示静态插画。

## 共用控件样式

[Control.astro](src/components/Control.astro) 根据是否传入 `href` 渲染原生链接或按钮。缩放只作用于内部的 `.control-content`，点击区域和键盘焦点框保持原位。文章正文链接保持原样。

在 [controls.css](src/styles/controls.css) 中调整 `--control-hover` 和 `--control-press` 可统一改变悬停和按下时的缩放比例。`--slider-duration` 控制主题滑块的移动时长。两个主题按钮的触控区域各自至少为 44 × 44 像素。启用减少动态效果时，选中位置直接更新，缩放和图标动画关闭。

在本地预览运行期间，另开终端执行以下检查。需要已安装的 Chrome。

```powershell
npx --yes --package @playwright/cli playwright-cli -s=blog-check open http://127.0.0.1:4366/ --browser=chrome
npx --yes --package @playwright/cli playwright-cli -s=blog-check run-code --filename=scripts/check-theme.js
npx --yes --package @playwright/cli playwright-cli -s=blog-check close
```

检查脚本会在两圈内每隔 20 毫秒核对光点位置，并在桌面和手机视口检查控件缩放、滑块双向移动、波纹与插画的对齐和运动连续性。它还会检查快速反向切换、刷新、跨页、键盘切换和减少动态效果。调整动画后还应实际观察文字和飞船经过波纹边界时的颜色和位置。
