# Design

## Context

旧站是 Hexo 7.3 + Arknights 主题的纯静态站，部署仓库为 `DesYJ/DesYJ.github.io`，GitHub Pages 当前从 `main` 分支根目录构建。仓库里只有构建产物，没有源稿；旧的六篇独立文章和 Hexo 源工程保存在本机 `F:\blog\Hexo`，线上第七篇是重复生成页。

新项目在 `J:\DSH_Data\WorkSpace\DesYJ_Portfolio` 独立管理，OpenSpec 与站点代码同仓库。本设计只覆盖规划，不开始实现；动机与范围见 `proposal.md`，行为约束见 `specs/` 下的四份规格。

约束：

- GitHub Pages 用户站只能有一个，地址固定为 `https://desyj.github.io/`，站点根路径为 `/`。
- 公开站必须可纯静态构建，不使用 SSR 或数据库；内容以 Git 仓库文件为唯一事实源。
- 本地后台基于 Sveltia，编辑能力限于结构化排版；PSD/Figma 只可通过本地工具提取为 Notes 草稿，不能自动变成页面。
- 第一版中文，英文只预留扩展点；长视频和大型 3D 文件不进入仓库。
- 当前 GitHub CLI 登录令牌只有 `gist`、`read:org`、`repo` scope；推送 `.github/workflows` 前需要补 `workflow` scope，或由 GitHub 网页端创建。

## Goals / Non-Goals

**Goals:**

- 用一套设计系统承载七个职业视角，首页以“技术美术（TA）/多栖美术”求职叙事为主。
- 一份项目记录可关联多个职业，不复制内容。
- 首页、About、Contact 支持基于预设 section 的结构化排版；文章和项目支持富文本与媒体。
- 在本地就能完成编辑、预览、保存和发布；每次保存都有 Git 历史。
- 安全地从旧站切换，旧文章和旧 URL 不丢，发布可回退。
- 为后续英文内容和自定义域名留出清晰扩展点。

**Non-Goals:**

- 不实现任意像素级自由拖拽画布，不实现 Webflow/Framer 式页面设计器。
- 不自动解析 PSD、Figma 或图片设计稿生成整页；本地解析只产出 Notes 草稿。
- 不引入数据库、多人协作 CMS、用户系统、评论系统或服务端表单。
- 不在第一版维护完整英文正文、语言切换和英文 SEO。
- 不在仓库托管长视频、大型 3D 模型或可执行文件。
- 不在第一版实现站内全文搜索、深色/浅色切换、评论、访问统计。
- 不重构或删除旧 Hexo 源工程；只读取它做迁移。

## Decisions

### 1. 站点框架与整体架构

采用 **Astro 7 静态输出 + Sveltia CMS + GitHub Actions + GitHub Pages**。

```text
+----------------------+        +---------------------------+
| 本地浏览器 /admin    |        | 公开访客                  |
|  Sveltia 编辑界面    |        |  https://desyj.github.io  |
+----------+-----------+        +-------------+-------------+
           |                                    ^
           | 本地文件模式 / GitHub 令牌         | 静态 HTML/CSS/JS
           v                                    |
+----------------------+        +---------------------------+
| Git 仓库内容文件     |        | GitHub Pages 产物         |
| src/content/**       |        | (Astro dist)              |
+----------+-----------+        +-------------^-------------+
           |                                    |
           | push / GitHub API                  | deploy-pages
           v                                    |
+----------------------+        +-------------+-------------+
| GitHub 仓库          | -----> | GitHub Actions            |
| DesYJ/DesYJ.github.io|        | validate -> build -> ship |
+----------------------+        +---------------------------+
```

理由：

- Astro 7 适合内容型作品集：默认少 JS、静态输出、组件自由度高，页面可以做得很设计化；需要画廊、媒体 facade、移动菜单时再用少量客户端脚本。
- Sveltia 是 Git 型 CMS，部署在纯静态站点上，无服务端；内容文件、Git 提交和静态页面天然一致。
- GitHub Actions 负责校验和构建，避免把 `dist` 手工提交进主分支。

备选方案与取舍：

| 方案 | 不采用的原因 |
|---|---|
| Next.js | 对本项目偏重，GitHub Pages 需要静态导出，图片优化和动态能力受限 |
| SvelteKit | 可行，但 CMS/主题生态和 Astro 相比没有优势，仍需 static adapter |
| Hugo | 纯博客合适，但作品集要大量自定义交互和版式，模板开发不如 Astro 直接 |
| Hexo | 迁移成本低，但旧主题与生态不再适合新作品集，内容又只有六篇，重建成本不高 |
| Keystatic | 本地模式好，但 GitHub 模式需要 Node 服务端，不适合只部署静态页面的 GitHub Pages |

### 2. 视觉方向与页面结构

视觉方向为 **Night Gallery**：深色舞台、纸白作品画框、每职业一个克制的强调色。它保留旧站的一点冷冽气质，但把“博客”改成“可投递的作品集”。

设计令牌：

- 背景 `#0b0c0f`，表面 `#12141a`，纸白 `#f2efe7`，正文 `#d8d8d8`，次要文字 `#8b8f98`。
- 职业强调色只用于编号、标签、悬停和局部线条，不大面积铺底：UI `#57d6ff`、动画 `#ff7a6b`、建模 `#ffb347`、绘画 `#f2d16b`、代码 `#b7f26d`、AI 调优 `#67e8c7`、平面 `#9d8cff`。
- 字体：拉丁标题与数字用自托管的 grotesk；等宽标签用 JetBrains Mono；中文用系统无衬线回退，避免为中文引入数 MB 字体。
- 图片在纸白画框内展示，圆角接近 0，避免作品被 UI 风格污染。
- 动效只做悬停预览、滚动出现、媒体 facade；`prefers-reduced-motion` 下关闭非必要动效。

“技术美术（TA）/多栖美术”是首页的总体定位，不单独占用一个角色页；它由首页 Hero、跨职业精选作品和“代码/技术”角色页共同表达。七个角色页固定为 UI、动画、建模、绘画、代码、AI 调优、平面/PS 排版，顺序可在后台调整。AI 调优覆盖模型训练、参数对比与 ComfyUI 工作流；目前通过 Mocap、YOLO26、本草药鉴、Imma 和 ComfyUI 五个项目体现。

#### 首页线框

```text
+--------------------------------------------------------------------+
| DesYJ   Work   Roles   Notes   About                CV   status    |
+--------------------------------------------------------------------+
| TA / MULTI-DISCIPLINARY ARTIST - 2026                              |
|                                                                    |
|  I MAKE WORLDS                    +---------------------------+     |
|  YOU CAN CLICK.                   | featured project frame    |     |
|  UI / MOTION / 3D / PAINT / CODE  | (paper-white matte)       |     |
|  [ View work ]  [ Download CV ]   +---------------------------+     |
+--------------------------------------------------------------------+
| 01  UI / 视觉设计         06 works   [thumb]                  ->   |
| 02  动画 / 动态           04 works   [thumb]                  ->   |
| 03  3D / 建模             05 works   [thumb]                  ->   |
| 04  绘画 / 插画           07 works   [thumb]                  ->   |
| 05  代码 / 技术           06 works   [thumb]                  ->   |
| 06  平面 / PS 排版        03 works   [thumb]                  ->   |
+--------------------------------------------------------------------+
| SELECTED WORK                                                      |
| +----------------------+  +--------------+  +--------------+       |
| | wide project         |  | tall         |  | square       |       |
| +----------------------+  +--------------+  +--------------+       |
| +--------------+  +----------------------+                        |
| | tall         |  | wide project         |                        |
| +--------------+  +----------------------+                        |
+--------------------------------------------------------------------+
| NOTES  - 最近 3 篇                                  [ 查看全部 ]   |
+--------------------------------------------------------------------+
| ABOUT / AVAILABLE FOR WORK / EMAIL / SOCIALS                       |
+--------------------------------------------------------------------+
```

首页使用页面搭建：Hero → 职业入口 → 精选作品 → 宣言/流程 → Notes → About/Contact。手机端角色行改为纵向卡片，首屏图片下移。

#### 角色页线框

```text
+--------------------------------------------------------------------+
| <- ALL ROLES                                       03 / 06        |
|                                                                    |
| 03  MODELING / 3D                                                  |
| "我做一些看起来能被摸到的物件。"                                  |
| Blender - Substance - Unity - ZBrush                              |
| [ View CV ]  [ Contact ]                                           |
+--------------------------------------------------------------------+
| +-------------------------------+  +----------------------------+   |
| | project 01 (large)            |  | project 02                 |   |
| +-------------------------------+  +----------------------------+   |
| +----------------------------+    +-------------------------------+ |
| | project 03                 |    | project 04 (large)            | |
| +----------------------------+    +-------------------------------+ |
+--------------------------------------------------------------------+
| CAPABILITIES                    PROCESS                            |
| - modeling                      - reference                        |
| - lookdev                       - blockout                         |
| - animation                     - final                            |
+--------------------------------------------------------------------+
| NEXT ROLE -> 绘画 / 插画                                           |
+--------------------------------------------------------------------+
```

角色页使用固定模板，字段来自 `roles` 集合；项目顺序优先使用角色的 `projectOrder`，未列入的关联项目按项目 `order` 追加。模板保证七个职业页风格一致，避免每个职业各写一套页面。

#### 项目页线框

```text
+--------------------------------------------------------------------+
| [ full-bleed cover, 16:9 or 21:9 ]                                 |
+--------------------------------------------------------------------+
| PROJECT TITLE                    ROLE - YEAR - TYPE                |
| summary                          Tools / Team / Links              |
+--------------------------------------------------------------------+
| 01 / CONTEXT                     body copy / process images         |
| +--------------+                 +-----------------------------+   |
| | meta / text  |                 | process image / video       |   |
| +--------------+                 +-----------------------------+   |
| +--------------------------------------------------------------+   |
| | full-width gallery / external video facade / 3D facade       |   |
| +--------------------------------------------------------------+   |
| OUTCOME / REFLECTION                                               |
+--------------------------------------------------------------------+
| NEXT PROJECT ->  /  BACK TO UI                                     |
+--------------------------------------------------------------------+
```

#### 文章页线框

```text
+--------------------------------------------------------------------+
| Notes / 2025                                            [ 存档 ]   |
| 4.20酒沫甘                                                         |
| 2025-04-20 - 561 chars - 3 min                                     |
+--------------------------------------------------------------------+
| [ optional cover ]                                                 |
| body: headings / paragraphs / images / code / links                |
| tags                                                               |
+--------------------------------------------------------------------+
| prev / next                                                        |
+--------------------------------------------------------------------+
```

#### 本地后台线框

```text
+--------------------------------------------------------------------+
| DesYJ Studio       [GitHub 模式] / [本地文件]        [ preview ]   |
+--------------+-----------------------------------------------------+
| Content      |  Home page sections                                 |
|  Home        |  + Hero ---------------------------------------+     |
|  Roles       |  | eyebrow [....]  title [....]               |     |
|  Projects    |  | featured project [relation]                |     |
|  Notes       |  +--------------------------------------------+     |
|  Pages       |  + Role index ---------------------------------+     |
|  Media       |  | intro [....]                               |     |
|  Settings    |  +--------------------------------------------+     |
|              |  [ + Add section ]  [ up ] [ down ] [ copy ]       |
+--------------+-----------------------------------------------------+
```

后台是 Sveltia 的表单界面，不另做一套后台产品。左侧是集合导航，右侧是字段编辑；`sections` 列表用可变类型列表呈现，每项有类型选择、字段、排序和复制。

### 3. 内容模型

内容全部存放在 `src/content/`。项目与文章使用 page bundle（每项一个目录，图片可放同目录），角色使用单 Markdown 文件，页面与站点设置使用 JSON。

| 集合 | 路径 | 作用 |
|---|---|---|
| `roles` | `src/content/roles/<slug>.md` | 七个职业页的定位、强调色、工具、能力、项目排序 |
| `projects` | `src/content/projects/<slug>/index.md` | 作品记录、封面、画廊、外链、正文与角色关系 |
| `notes` | `src/content/notes/<slug>/index.md` | 新文章与旧站存档文章 |
| `pages` | `src/content/pages/*.json` | 首页、About、Contact 的 section 序列 |
| `site` | `src/content/site.json` | 站点身份、联系方式、CV、社交链接和可用状态 |

`roles` 字段：`name`、`slug`、`order`、`englishName`、`tagline`、`intro`、`accent`、`tools[]`、`capabilities[]`、`projectOrder[]`、`status`。

`projects` 字段：`title`、`slug`、`status`、`featured`、`order`、`year`、`type`、`roles[]`、`cover`、`coverAlt`、`summary`、`roleOverrides[]`、`body`、`gallery[]`、`tools[]`、`credits[]`、`links[]`、`video`、`model`、`outcome`。

`notes` 字段：`title`、`slug`、`date`、`status`、`legacy`、`legacyPath`、`tags[]`、`cover`、`excerpt`、`body`。

`gallery[]` 每项为 `{image, alt, caption}`；`links[]` 每项为 `{label, url}`；`roleOverrides[]` 每项为 `{role, summary}`，用于同一项目在不同职业页里换一句介绍。`video` 为 `{provider, url, title}`，`provider` 只允许 `bilibili`、`youtube`、`external`；`model` 为 `{provider, title, url}`，只接受外部允许的嵌入地址。

`pages` 的 `sections[]` 是可排序列表，`type` 为预设类型，字段由类型决定：

| section | 用途 | 主要字段 |
|---|---|---|
| `hero` | 首页首屏 | eyebrow、title、subtitle、tags、featuredProject、primaryCta、secondaryCta |
| `roleIndex` | 职业入口 | title、intro |
| `featuredWork` | 精选作品 | title、intro、variant、projects |
| `statement` | 方法论/宣言 | title、body、highlight |
| `process` | 工作流程 | title、intro、steps[] |
| `quote` | 引用 | quote、source |
| `notesStrip` | 最新笔记 | title、count |
| `aboutStrip` | 简介入口 | title、body、image、ctaLabel、ctaUrl |
| `contact` | 联系 | title、body |
| `mediaBreak` | 全幅图/画框 | image、alt、caption、variant |
| `timeline` | 经历/项目时间线 | title、intro、items[] |
| `toolkit` | 工具与能力分组 | title、intro、groups[] |

`featuredWork.variant` 支持 `mosaic`、`grid`、`list` 三个预设；`mediaBreak.variant` 支持 `full`、`contained`。这些变体由代码实现，后台只能选择，不能新增。`timeline` 和 `toolkit` 是为 About 页补充的 section，仍属于结构化页面搭建，不开放任意字段。

路由：

```text
/                                  首页
/roles/<role>/                     角色页
/work/                             全部作品
/work/<slug>/                      项目详情
/notes/                            Notes 列表
/notes/<slug>/                     新文章
/YYYY/MM/DD/<slug>/                旧文章原路径
/2025/04/20/4-20酒沫甘-4-20酒沫甘-1d4118a3a1f78078a12ce3bb22ccae77/  旧重复页跳转
/about/                            About
/contact/                          Contact
/archives/                         跳转到 /notes/
/admin/index.html                  后台
/rss.xml                           Notes RSS
/sitemap-index.xml                 sitemap
/robots.txt
```

`rss.xml`、`sitemap-index.xml` 和 `robots.txt` 使用 Astro 官方集成或静态生成；后台入口加 `noindex`。

### 4. 结构化排版与设计稿接入

后台能力边界：

- 可做：增删、复制、排序页面 section；切换预设变体；编辑字段、富文本、项目关系、媒体、站点设置。
- 不可做：新建未注册 section、写任意 HTML/CSS/JS、自由定位元素、上传整页设计稿直接发布、修改组件代码。
- 本地设计导入（`pnpm dev`）：PSD/Figma 可提取为 Notes 草稿，用于编辑博客正文；不生成页面 section、不还原整页布局。
- 角色页和项目页使用固定模板，但可编辑文案、项目归属、顺序、媒体和角色覆盖简介；这样既保留设计一致性，也给内容足够控制。

设计稿工作流：

1. 用户把 PSD/Figma 导出图、尺寸和意图说明放到 `docs/design-references/<date>/`，该目录不参与公开构建。
2. 开发者把它转成新的 Astro 组件，或现有 section 的新 `variant`；同时补字段 schema、Sveltia 配置和预览。
3. 用户审阅后，后台才会出现这个新模块或新变体。
4. 设计稿本身不成为运行时内容，也不被后台解析。

### 5. 本地后台

- 入口：开发服务器下打开 `http://localhost:4321/admin/index.html`；构建产物中为 `/admin/`。
- 本地文件模式：使用 Chromium 的文件系统访问能力选择项目根目录，保存只写本机文件；需要手动 `git push`。适合批量整理和离线编辑。
- GitHub 模式：用最小权限的 fine-grained PAT 登录，保存直接提交到 `DesYJ/DesYJ.github.io` 的 `main`，随后触发 Actions。令牌只存浏览器本地存储，不进仓库。
- 发布语义：`status=draft` 的内容可保存但公开站过滤；改成 `published` 并保存后，GitHub 提交触发构建，构建成功才更新 Pages。构建失败时旧站点继续在线。
- 校验：Sveltia 必填字段 + `pnpm validate:content` + Astro/Zod 构建校验。字段校验失败时后台阻止保存；跨文件校验失败时 CI 阻止发布。
- 预览：Sveltia 表单预览用于快速看字段；精确效果用本地 `pnpm dev` 站点预览。第一版不实现 iframe 实时预览。
- 后台脚本自托管：把当前 Sveltia 浏览器包固定到 `public/admin/vendor/`，记录版本与校验和，提供 `pnpm admin:sync` 手动升级；原因是中国网络访问 unpkg 不稳定、后台应可离线工作。官方文档更推荐不固定版本的 CDN，此处以可用性优先。
- 媒体：项目封面与画廊使用 entry-relative 图片并由 Astro 优化；旧文章图片放 `public/media/legacy/`，新文章正文图片走 `/media/notes/`；站点级 Logo、CV、OG 图放 `public/media/site/`。单个图片建议小于 5 MB，超过阈值由校验脚本阻止；长视频只存外链。

### 6. GitHub Actions 与 Pages 发布

仓库结构：

```text
DesYJ_Portfolio/
  astro.config.mjs
  package.json
  pnpm-lock.yaml
  src/
    pages/
    layouts/
    components/
    content/
    i18n/
    styles/
  public/
    admin/
      index.html
      config.yml
      vendor/
    media/
  scripts/
    validate-content.mjs
    sync-admin.mjs
  docs/
    design-references/
  .github/workflows/
    ci.yml
    deploy.yml
  openspec/
```

工作流：

- `ci.yml`：在 PR 和非默认分支运行 `pnpm install --frozen-lockfile`、`pnpm validate:content`、`pnpm build`；不部署。
- `deploy.yml`：在 `main` push 和 `workflow_dispatch` 运行同样校验，然后 `upload-pages-artifact` + `deploy-pages`；需要 `pages: write`、`id-token: write`，使用 concurrency 防止并发发布。
- 发布后烟测：用 `curl` 或 Node 脚本检查首页、七个角色页、样本项目页、六篇旧 URL、Notes、About、404、RSS、sitemap；失败只告警/标记，不自动回滚内容。
- 站点构建根路径 `/`，`site: 'https://desyj.github.io'`，不配置 base。

### 7. 旧内容迁移方案

迁移前先记录当前 `main` HEAD 和 Pages 配置，不依赖本文件里的哈希。当前线上构建对应提交 `04767699`，Pages 为 `legacy`、`main` 根目录，可作为核对起点。

备份：

1. 在旧 `main` HEAD 创建标签 `legacy-hexo-2025-04-20` 和分支 `legacy-hexo-2025-04`，推送并确认可检出。
2. 另存 Pages 配置快照和旧站根页面，作为回退检查依据。
3. 旧 Hexo 源工程 `F:\blog\Hexo` 保持只读，不移动、不删除。

内容迁移映射：

| 标题 | 旧 URL | 处理 |
|---|---|---|
| 3.30月记 | `/2025/03/30/3-30月记/` | 迁移，保留旧路径 |
| 4.20酒沫甘 | `/2025/04/20/4-20酒沫甘/` | 迁移，保留旧路径 |
| Hello World | `/2025/03/16/hello-world/` | 迁移，保留旧路径 |
| 独立游戏管理心得 | `/2025/03/18/Managing-an-Indie-Game/` | 迁移，保留旧路径 |
| Markdown学习笔记 | `/2025/03/16/Markdown-notes/` | 迁移，保留旧路径 |
| Sucklood(嗜血)游戏开发日志 | `/2025/03/17/sucklood/` | 迁移，保留旧路径 |

旧站第四篇“4.20酒沫甘”的重复生成页指向一个空标题副本，迁移时生成一个带 `noindex` 的跳转页到正文章节，不创建第七篇内容。旧文章保留原日期和正文；图片从 `DesYJ/img` 原始链接下载到 `public/media/legacy/`，Markdown 改写为本地地址；迁移脚本或人工核对每张图返回 200。旧文章在 Notes 显示“存档”，不进入首页精选。

### 8. 迁移与发布步骤

1. 先完成备份分支和标签，确认新分支 `rebuild/astro` 从 `main` 创建。
2. 在新分支替换旧构建产物为 Astro 源码与迁移内容，跑本地预览和校验；不切换 Pages。
3. 推送新分支，让 `ci.yml` 通过；若需要预览，部署到临时地址或本地预览，不占用用户站。
4. 合并到 `main`；把 Pages 发布方式从 legacy branch 改成 GitHub Actions，触发首轮部署。
5. 发布后烟测；抽查首页、角色页、项目页、旧文章、404 和移动端。
6. 若上线失败或出现严重回归：把 Pages 切回 `legacy-hexo-2025-04` 分支，或将 `main` 回退到旧提交；新站内容不删除，保留在分支和 Git 历史中。
7. 记录实际发布 URL、旧链接、未完成项和媒体体积。

### 9. 关键风险与应对

- [GitHub Pages 在国内访问不稳定] → 站点保持纯静态、资源自托管、压缩图片；后续可加自定义域名和 CDN，不改变架构。
- [Sveltia 比 Decap 年轻，接口可能变化] → 固定后台脚本版本并记录校验和；升级前在本地分支验证；保留 Decap 兼容配置的退路。
- [后台直接提交 main 可能发布坏内容] → 保存前字段校验，CI 再做跨文件与构建校验；失败不部署；紧急时回退 Git。
- [令牌保存在浏览器] → 使用 fine-grained PAT，只授权目标仓库 Contents 读写；不把 token 写入仓库；公共电脑上退出登录。
- [图片让仓库膨胀] → 单文件阈值、总量阈值、长视频外链；项目图片用 Astro 生成响应式变体。
- [Sveltia 本地文件模式依赖 Chromium] → 在文档中明确 Edge/Chrome；其他浏览器使用 GitHub 模式。
- [设计稿与实现的预期不一致] → 先做静态视觉样张，再转组件；后台只提供已实现变体，不承诺自动还原设计稿。
- [真实作品素材不足] → 上线前先做项目清单和素材收集；允许用旧站真实素材做布局验证，但正式页面不得虚构项目、客户或数据。
- [`gh` 令牌缺 workflow scope] → 实施前运行 `gh auth refresh -h github.com -s workflow` 或在网页端创建 workflow 文件。
- [旧 URL 含中文和编码] → 迁移后逐条测试百分号编码地址，避免只测试解码后的路径。

## Migration Plan

备份、迁移、分支验证、Pages 切换和回退步骤见上节“旧内容迁移方案”和“迁移与发布步骤”。执行时以 `main` 实际 HEAD 为准，先备份再改动；新站未通过本地和分支校验前，不切换 Pages。

## Open Questions

以下属于内容或后续扩展，不改变本设计，也不阻塞 OpenSpec 审批：

- 七个职业的最终顺序、强调色和首屏文案：先按 UI、动画、建模、绘画、代码、AI 调优、平面/PS 排版排列，后台可改。
- 真实项目清单、项目归属、每项封面/画廊/视频链接：上线前需要用户提供；不能用虚构内容填充正式站。
- CV、邮箱、社交账号和头像/Logo：可先留空或使用现有信息，上线前补齐。
- 是否在下一版加自定义域名、站内搜索、英文完整站：架构已预留，分别另开变更。
