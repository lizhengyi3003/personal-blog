# 飞船的个人博客

Astro 构建的个人主页与静态博客，部署目标为 GitHub Pages，站点域名 `feichuan.ltd`。

## 本地开发

```powershell
npm install
npm run dev
```

## 构建

```powershell
npm run build
npm run preview
```

文章页面位于 `src/pages/blog/`，主页项目数据位于 `src/pages/index.astro`。当前站点使用 `feichuan.ltd` 作为 GitHub Pages 自定义域名，发布流程由 `.github/workflows/pages.yml` 自动执行。

## 站点结构

- `/` 个人主页与项目展示
- `/blog/` 文章列表
- `/blog/starting-this-blog/` 首篇建站记录
- `/sitemap.xml` 搜索引擎站点地图

提交到 `main` 后，GitHub Actions 会自动构建并发布到 GitHub Pages。
