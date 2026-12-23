# Tasks

> 状态：规划阶段。用户批准本 OpenSpec 之前，不执行以下任务。

## 1. 备份与工程准备

- [x] 1.1 记录当前 `main` HEAD、Pages 配置和旧站首页快照；创建 `legacy-hexo-2025-04-20` 标签与 `legacy-hexo-2025-04` 分支并推送。验证：`git ls-remote` 能看到标签和分支，检出后首页与 2025-04 旧站一致。
- [x] 1.2 在项目目录初始化 Git、添加 `origin` 为 `DesYJ/DesYJ.github.io`、获取远端历史并从 `main` 创建 `rebuild/astro` 分支。验证：`git status` 保留未跟踪的 OpenSpec 文件，当前分支为 `rebuild/astro`，旧站文件仍在。
- [x] 1\.3 补齐 GitHub CLI 的 `workflow` scope，或记录在网页端创建 workflow 的替代步骤。验证：`gh auth status` 显示 `workflow`；若走网页端替代，则 `docs/release.md` 有步骤。
- [x] 1\.4 编写 `docs/legacy-migration.md`，列明六篇文章、旧 URL、重复页、图片引用和旧站提交。验证：文档中六篇文章与 `F:\blog\Hexo\source\_posts` 一一对应，图片引用清单为 9 条。

## 2. Astro 工程与持续集成

- [x] 2\.1 初始化 Astro 7 + TypeScript + pnpm 工程，配置 Node 版本和 `packageManager`。验证：`pnpm install`、`pnpm dev`、`pnpm build` 均成功。
- [x] 2\.2 配置 `site`、`base`、sitemap、RSS、字体与基础内容集合，保持 `output: 'static'`。验证：`pnpm astro check` 与 `pnpm build` 通过，`dist/` 包含静态 HTML。
- [x] 2\.3 添加 `README.md` 的本地开发与构建章节。验证：按 README 从干净安装启动开发服务器并打开首页。
- [x] 2\.4 添加 `.github/workflows/ci.yml`，只在 PR 和非默认分支运行安装、内容校验和构建。验证：`actionlint` 通过，推送一个测试分支后 CI 成功且没有部署步骤。

## 3. 设计系统与页面外壳

- [x] 3\.1 实现 Night Gallery 设计令牌、字体加载和角色强调色映射。验证：本地样式页或开发工具中可看到七种角色色，正文/背景对比度达到可读标准。
- [x] 3\.2 实现 Header、主导航、移动端菜单、Skip link、Footer 和 CV 入口。验证：360px 宽度下无横向滚动；Tab 可以依次到达导航、CV 和菜单关闭按钮；焦点可见。
- [x] 3\.3 实现 ProjectCard、RoleRow、SectionHeader、Tag、MediaFrame、MediaFacade 等基础组件。验证：用真实旧站图片和临时 fixture 渲染，组件不依赖具体页面数据。
- [x] 3\.4 实现滚动出现、悬停预览和媒体 facade 的克制动效，并支持 `prefers-reduced-motion`。验证：系统减少动效时，非必要动画和位移不执行；媒体点击后才加载外部内容。
- [x] 3\.5 编写 `docs/design-system.md`，记录颜色、字体、间距、组件和变体。验证：文档中的令牌与 `src/styles` 实际值一致。

## 4. 内容模型与本地后台

- [x] 4\.1 定义 `roles`、`projects`、`notes`、`pages`、`site` 的 Astro Zod schema 和加载器。验证：`pnpm astro check` 通过；缺少必填字段、引用不存在的角色时构建失败。
- [x] 4\.2 配置 Sveltia 的五个集合、关系字段、状态字段、page sections 可变类型列表和中文标签。验证：本地后台能分别新建、编辑、删除一条角色、项目、文章、页面和站点设置，并保存到预期路径。
- [x] 4\.3 自托管固定版本的 Sveltia 脚本并提供 `pnpm admin:sync`，记录版本和校验和。验证：断开外网后 `/admin/index.html` 仍能加载登录界面；脚本版本写入 `docs/admin.md`。
- [ ] 4.4 配置项目/文章的 entry bundle 图片路径、站点级媒体路径和媒体库。验证：上传一张项目封面后文件进入项目目录，上传一张文章图片后可通过 `/media/notes/` 访问，页面加载成功。
- [x] 4\.5 实现 `pnpm validate:content`，检查角色引用、项目至少一个职业、媒体存在、旧路径唯一、超大文件和不安全外链。验证：分别制造缺失角色、缺失图片、重复旧路径、超大图片四类错误，脚本均失败并指出具体条目。
- [x] 4\.6 编写 `docs/admin.md`，说明本地文件模式、GitHub 模式、fine-grained PAT 权限、保存/发布语义和冲突处理。验证：按文档用本地文件模式完成一次不提交的草稿保存。

## 5. 公开站页面

- [x] 5\.1 实现首页 sitemap（页面 section 渲染器），覆盖十二种 section 类型和三个预设变体；新增 `timeline` 与 `toolkit` 用于 About 页。验证：用 fixture 页面逐一渲染每个 section 和变体，未填写字段不产生空容器。
- [x] 5\.2 实现角色页、角色入口和 `/work/` 全部作品页，按 `projectOrder` 排序并对未列入的项目按 `order` 追加。验证：一个关联 UI 和代码的项目出现在两个角色页且链接到同一详情；一个未关联绘画的项目不出现在绘画页。
- [x] 5\.3 实现项目详情页，支持封面、画廊、外链视频 facade、外部 3D facade、credits、links、outcome 和角色覆盖简介。验证：缺少视频/模型字段时不渲染空模块；外链点击前不请求外部 iframe。
- [x] 5\.4 实现 About、Contact、CV 下载、可接状态和 404 页。验证：删除站点设置中的 CV 后，导航和 About 不出现下载链接；Contact 无服务端表单且链接可用。
- [x] 5\.5 把界面文案集中到 `src/i18n/zh-CN.ts`，并为路由预留 locale helper；第一版不显示无效语言切换。验证：源码中主要页面无硬编码长文案；页面导航看不到无目标的 English 入口。
- [x] 5\.6 实现 SEO 元数据、Open Graph、RSS、sitemap 和 robots.txt，排除 draft 与 `/admin`。验证：构建后首页、文章页、`rss.xml`、`sitemap-index.xml` 和 `robots.txt` 存在；sitemap 不含 draft 和三方路径。
- [x] 5\.7 对组件和模板做基础无障碍与响应式检查：语义标题、alt、键盘焦点、360px 手机宽度。验证：`pnpm build` 后按键盘完成首页到项目详情的导航；手机宽度无横向滚动。

## 6. Notes 与旧站迁移

- [x] 6\.1 实现 `/notes/`、`/notes/<slug>/` 和旧日期路径 `/YYYY/MM/DD/<slug>/` 的路由与模板。验证：fixture 文章分别通过新路径和旧路径渲染，页面结构一致。
- [x] 6\.2 迁移六篇文章的标题、日期、正文、代码块和链接，设置 `legacy: true` 与 `legacyPath`。验证：六篇均可通过旧 URL 访问；逐篇人工抽查段落、代码块和链接；Notes 中仍只有六篇存档。
- [x] 6\.3 把九张旧文章图片下载到 `public/media/legacy/`，改写 Markdown 图片地址并保留 alt。验证：九张图片本地路径均返回 200；文章页无 404 图片请求。
- [x] 6\.4 生成旧重复页的 `noindex` 跳转页，并把 `/archives/` 跳转到 `/notes/`。验证：重复页跳到正文章节，不进入 Notes 列表；`/archives/` 可跳转。
- [x] 6\.5 为旧文章显示“存档”标记，并确保首页默认精选不自动纳入旧文章。验证：Notes 列表显示六个存档标记；首页最新笔记位不出现存档文章。
- [x] 6\.6 更新 `docs/legacy-migration.md` 的最终映射和抽查记录。验证：文档列出六个旧 URL、重复页处理、九张图片最终路径和迁移日期。

## 7. 真实内容与上线前清理

- [x] 7\.1 收集真实项目清单并写入 `docs/content-inventory.md`：标题、所属职业、年份、类型、一句话摘要、至少一张封面和外部链接。验证：每个上线项目都有用户提供的素材，不包含临时 fixture；至少每个角色有一个真实项目。
- [x] 7\.2 把真实项目、角色文案、首页 section、About/Contact 和站点设置填入内容文件。验证：`pnpm build` 通过；七个角色页和作品页使用真实内容；没有 draft 内容进入公开站。
- [x] 7\.3 移除 QA fixture，搜索并清理占位文案、fake 名称和临时图片。验证：仓库搜索不到 fixture 标记；每个公开项目的封面、职业和摘要均已填写。
- [x] 7.4 补齐 CV、邮箱、社交链接；默认 OG 按用户要求停用，可选头像未提供时隐藏。验证：页面外部链接可达；CV PDF 可下载；未配置的可选字段不产生空模块。

## 8. 后台联调、发布与验收

- [ ] 8.1 在本机用 Sveltia 本地文件模式完成一次端到端：编辑文章 → 保存 → 刷新本地页面 → 检视 Git diff。验证：文件变化只在本地，页面刷新能看到新内容，且不产生远端提交。
- [ ] 8.2 在 `rebuild/astro` 分支验证 GitHub 模式：临时把后台分支指向该分支，用 fine-grained PAT 保存一条 draft，再改回 `main`。验证：远端出现对应提交，draft 不出现在公开构建；PAT 只有目标仓库 Contents 读写权限。
- [x] 8\.3 推送 `rebuild/astro`，确认 CI 通过；创建或检查 PR 到 `main`。验证：CI 成功、PR 的 diff 只包含新站源码/内容/文档，不包含旧构建产物或被误改的旧站备份。
- [x] 8\.4 生成桌面 1440px、平板 768px、手机 360px 的关键页面截图并做视觉审查；检查控制台错误、字体、图片、文本溢出和空状态。验证：截图覆盖首页、七个角色页、一个项目页、Notes、旧文章、About/后台；无未处理的控制台错误和空模块。
- [x] 8\.5 添加 `deploy.yml`，确认备份标签/分支存在，合并 `rebuild/astro` 到 `main`，把 Pages 发布方式切到 GitHub Actions 并触发部署。验证：部署在 10 分钟内成功，`https://desyj.github.io/` 返回新首页，HTTPS 正常。
- [x] 8\.6 运行发布后烟测：首页、七个角色页、一个项目页、六篇旧 URL、Notes、About、404、RSS、sitemap 均返回预期状态。验证：烟测脚本或手动记录全部通过；检查线上图片和旧文章链接。
- [x] 8\.7 验证回滚路径：在 Pages 设置中确认 `legacy-hexo-2025-04` 可选，记录切换步骤；不实际长期回退。验证：`docs/release.md` 写明上一版部署回退和旧站切换两种路径，备份分支可检出。
- [x] 8\.8 更新 `README.md` 的线上地址、发布说明、后台入口、已知限制和素材所有权。验证：按 README 可以找到线上地址、后台 URL、回滚步骤和媒体限制说明。

## Workflow follow-up

- 用户验收通过后，再归档本 change 并同步主规格。
- 归档时记录线上地址、实际部署结果、旧链接检查结果、未补齐的真实内容和后续英文/域名计划。
