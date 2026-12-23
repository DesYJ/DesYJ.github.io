# 发布与回滚

## 当前基线

- 线上地址：<https://desyj.github.io/>
- 仓库：`DesYJ/DesYJ.github.io`
- 默认分支：`main`
- 新站开发分支：`rebuild/astro`
- 旧站备份：分支 `legacy-hexo-2025-04`、标签 `legacy-hexo-2025-04-20`
- 备份时旧站 `main` HEAD：`047676997a86048d9019cf2bdb789d146c8f0b67`
- 旧 Pages 配置：从 `main` 根目录 legacy 构建
- 当前 Pages 配置：GitHub Actions（`build_type: workflow`），2026-12-23 已切换并成功部署
- 旧站首页快照：`docs/legacy-home-2025-04.html`
- 旧 Pages 配置快照：`docs/legacy-pages-config.json`

最近一次成功部署：`Deploy to GitHub Pages` 在 `main` 上完成 build、deploy 和 smoke；线上 <https://desyj.github.io/> 返回新站。

## 正常发布流程

1. 在 `rebuild/astro` 改代码或内容，运行 `pnpm verify`。
2. 推送到 `rebuild/astro`，确认 `CI` 工作流通过。
3. 打开 PR 到 `main`，检查 diff 不包含旧站构建产物。
4. 合并到 `main`；`Deploy to GitHub Pages` 触发。
5. 如果 Pages 仍是旧发布方式，在仓库 **Settings → Pages → Build and deployment** 把 Source 改为 **GitHub Actions**，然后重跑 `Deploy to GitHub Pages`。
6. 查看 Actions：`pnpm verify`、上传、部署、烟测都应通过。

`Deploy to GitHub Pages` 会在部署后自动检查首页、六个角色页、项目页、六篇旧文章、Notes、About、RSS、sitemap、后台入口和 404。

## 首次切 Pages

当前仓库的 Pages 是 legacy：

```text
build_type: legacy
source: main / 
```

切换到 Actions 之前先确认备份：

```bash
git ls-remote --heads origin legacy-hexo-2025-04
git ls-remote --tags origin legacy-hexo-2025-04-20
```

如果 `gh` 令牌没有 `workflow` 权限，先执行：

```bash
gh auth refresh -h github.com -s workflow
```

推送 `.github/workflows` 需要这个权限；没有权限时也可以先在 GitHub 网页端创建 workflow 文件。

Pages 切换可以用网页端，也可以先读取配置再更新：

```bash
gh api repos/DesYJ/DesYJ.github.io/pages
gh api -X PUT repos/DesYJ/DesYJ.github.io/pages -f build_type=workflow
```

如果 API 拒绝，使用网页端 **Settings → Pages → Build and deployment → Source: GitHub Actions**，以网页端结果为准。

## 回滚

### 回退到上一版 Actions 部署

1. 在 Actions 里找到上一轮成功的 `Deploy to GitHub Pages`，重新运行；或
2. `git revert` 对应提交并推送，让正常流程重新部署。

### 切回旧站

网页端：

1. **Settings → Pages → Build and deployment**。
2. Source 选择 **Deploy from a branch**。
3. Branch 选择 `legacy-hexo-2025-04`，目录 `/`。
4. 保存并等待部署；旧站 `https://desyj.github.io/` 恢复。

API 形式（若仓库 API 接受 legacy source 字段）：

```bash
gh api -X PUT repos/DesYJ/DesYJ.github.io/pages \
  -f build_type=legacy \
  -F 'source[branch]=legacy-hexo-2025-04' \
  -F 'source[path]=/'
```

如果 API 报错，直接用网页端切换，不要反复尝试破坏当前配置。

## 发布后检查

- 首页、六个角色页、一个项目页、Notes、旧文章、About、Contact 返回 200
- `/rss.xml`、`/sitemap-index.xml` 返回 200
- `/admin/index.html` 返回 200，后台登录界面可见
- 不存在的路径返回 404
- 旧文章图片和控制台无 404
- 页面在 360px 宽度没有横向滚动

本地 QA 截图在 `docs/qa/`（不提交）。截图覆盖 1440 / 768 / 360 宽度、六个角色页、项目页、Notes、旧文章、About 和后台。
