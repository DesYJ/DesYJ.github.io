# Proposal

## Why

旧 Hexo 博客最后更新停在 2025-04-20，主题和交互已不适合现在的求职展示。它本质上是 6 篇个人记录，不足以说明你在 UI、动画、建模、绘画、代码和平面排版上的实际能力；继续维护旧栈的价值不高。

现在需要把分散的能力和项目整合成一份可投递的作品集：先以“技术美术（TA）/多栖美术”为主线，再让招聘方按职业视角查看对应作品。旧站本地源稿已找到，AI 辅助开发和 Git 型后台也已成熟，重建成本比继续修补旧站更低。

## What Changes

- 用 Astro 7 重建公开站，继续部署在 `https://desyj.github.io/`，仓库仍为 `DesYJ/DesYJ.github.io`。
- 首页以精选作品和职业入口为主；提供 UI、动画、建模、绘画、代码、AI 调优、平面/PS 排版七个角色页，以及项目详情页、Notes、About、CV/联系入口。
- 同一项目只保存一份，可关联多个职业；项目页支持图片画廊、外链视频和外部 3D 嵌入。
- 保留旧站 6 篇独立文章为 Notes/旧站存档，兼容旧 URL；第 7 篇重复生成页不迁移。
- 增加本地 `/admin` 后台：编辑文章、项目、角色、媒体和站点设置；以预设 section 块进行结构化页面搭建（增删、排序、切换版式），不做任意像素级自由拖拽。
- 用 Sveltia CMS + Git 型内容文件管理内容；本地可离线编辑，联网时可提交到 GitHub；后台写操作需要鉴权。
- 建立 GitHub Actions 构建与 Pages 发布流程；发布前保留旧站分支/标签，先在新分支验证，再切换线上发布方式。
- 中文内容先行；内容模型和路由为后续英文版本预留 i18n，不在第一版维护完整双语正文。
- **不做**：自由拖拽网页画布、PSD/Figma 整页自动还原、在线多人数据库 CMS、服务端表单/会员系统、长视频仓库托管、第一版完整英文正文。PSD/Figma 只通过本地工具提取为 Notes 草稿。

## Capabilities

### New Capabilities

- `portfolio-showcase`：公开站的信息架构、职业视角、作品墙、项目详情、文章、About/CV、响应式与可访问性。
- `local-studio`：本地后台的内容模型、结构化页面搭建、富文本编辑、媒体管理、鉴权、校验与发布。
- `legacy-content`：旧 Hexo 文章的迁移、存档、旧 URL 兼容与重复页清理。
- `site-delivery`：仓库结构、GitHub Actions 构建、GitHub Pages 发布、旧站备份、预览与回滚。

### Modified Capabilities

无。当前项目没有既有 OpenSpec 能力。

## Impact

- 新项目目录：`J:\DSH_Data\WorkSpace\DesYJ_Portfolio`；OpenSpec 与站点代码同仓库管理。
- 依赖：Astro 7、Sveltia CMS、Node 22.23+、pnpm；需要 GitHub Actions 与 Pages 权限，首次部署可能需要补充 `workflow` scope。
- 仓库策略：保留旧站备份分支或标签；新站源码进入仓库后替换旧的构建产物，GitHub Pages 改为从 Actions 发布。
- 媒体策略：图片压缩后入库，长视频和 3D 使用外部平台；站点规模控制在 GitHub Pages 的 1 GB 站点限制内。
- 风险：GitHub Pages 在国内访问可能不稳定；Sveltia 的后台能力止于“结构化排版”，设计稿转组件需要人工开发。
