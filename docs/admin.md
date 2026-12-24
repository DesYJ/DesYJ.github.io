# 本地后台

后台入口：`http://localhost:4321/admin/index.html`（开发服务器）或 `https://desyj.github.io/admin/`。

后台是 Sveltia CMS，不是传统数据库后台。它直接编辑仓库里的 Markdown/JSON，保存就是一次 Git 提交。

## 工作模式

### 本地仓库模式

1. 启动开发服务器：`pnpm dev`。
2. 用 Edge 或 Chrome 打开 `http://localhost:4321/admin/index.html`。
3. 点击“使用本地仓库”，选择本项目的根目录。
4. 保存只写本机文件；需要发布时用 Git 提交并推送。

这个模式依赖 Chromium 的 File System Access API。Firefox、Safari 不支持。

### GitHub 模式（其他电脑 / 线上后台）

1. 直接在任意电脑打开 <https://desyj.github.io/admin/index.html>，不需要克隆仓库或运行 `pnpm dev`。
2. 点“使用访问令牌登录”。
3. 用 GitHub 的 fine-grained PAT，只授权 `DesYJ/DesYJ.github.io` 一个仓库：
   - Contents：Read and write
   - Metadata：Read
   - 不启用 Editorial Workflow 时不需要 Pull requests
4. 保存会直接提交到 `public/admin/config.yml` 里配置的分支（当前是 `main`），并触发 GitHub Actions。

令牌只保存在浏览器本地存储，不进仓库。公共电脑上用完请退出登录，丢失时到 GitHub 撤销。

> GitHub Pages 没有内置 OAuth 代理，所以当前隐藏了“使用 GitHub 按钮登录”的默认 Netlify OAuth 按钮，只保留访问令牌登录。若以后需要“用 GitHub 账号一键登录”，需要单独部署 Cloudflare Workers 上的 Sveltia CMS Authenticator 并注册 GitHub App；这是另一项部署工作。

## 保存与发布

- `status: draft`：可以保存，但公开站、RSS、sitemap 会过滤掉。
- `status: published`：保存后提交到 GitHub，Actions 构建成功才更新线上。
- 构建失败时，线上仍保持上一版；不会因为一次保存把站点换坏。
- 想改 URL 时改 `slug`；改完会重命名文件，Sveltia 会同步更新关系引用。改之前先确认没有旧链接需要保留。

## 页面区块

“页面”集合里的首页、About、Contact 使用 `sections` 列表。每个区块先选类型，再填字段：

- `hero`：首屏
- `roleIndex`：七个职业入口（含 AI 调优）
- `featuredWork`：精选作品，支持 `mosaic` / `grid` / `list`
- `statement`：宣言
- `process`：步骤
- `quote`：引用
- `notesStrip`：最新 Notes
- `aboutStrip`：About 入口
- `contact`：联系
- `mediaBreak`：全幅或画框图片
- `timeline`：时间线
- `toolkit`：工具与能力分组

可以增删、复制、排序和切换预设版式，但不能新造区块类型，也不能写任意 HTML/CSS/JS。

## 职业、作品与关系

- 作品只保存一份，`所属职业` 可多选；同一个项目可以同时出现在多个职业页。
- 职业页的“项目排序”只负责顺序；项目是否属于该职业，由项目的“所属职业”决定。
- “按职业改写简介”可以让同一个项目在不同职业页换一句更贴切的说明。
- 新增项目后，记得检查职业排序和首页精选列表。

## 内容确认

每个作品、Note、职业页和页面都有 `内容已确认`（`reviewed`）字段，用来记录“这一页我核对或改写过”。

- 在本地 `pnpm dev` 下，后台顶部的 **内容确认** 图标会打开状态面板（也可以直接访问 `/admin/review/index.html`）。
- 面板按作品 / Notes / 职业页 / 页面列出条目，可以只看“未确认”或“已确认”，也可以搜索。
- 勾选会直接写入该文件的 `reviewed: true`；取消勾选会删除这个字段。面板是本地工具，线上静态后台没有这个接口。
- 这个标记只代表“我已核对”，不会改变草稿/发布状态。之后再改内容不会自动取消标记；需要时手动取消。
- 线上后台也可以在条目里直接勾选 `内容已确认`，只是没有汇总面板。

## 团队与素材

作品页的 `团队与素材`（`credits`）只写协作者、项目组、素材来源、工具和外部平台，不再把 Des_YJ 自己列进去；个人职责由职业页的项目简介和项目正文表达。

## 媒体规则

- 作品封面、画廊：随作品目录保存。
- Note 正文图片：`public/media/notes/`，插入后得到 `/media/notes/...`。
- 站点级图片、CV：`public/media/site/`；默认 OG 图已停用，项目页仍使用各自封面。
- 长视频不要上传仓库，填 B站 / YouTube / 外部链接；3D 填 Sketchfab 或外部 URL。
- 单张图片建议小于 5 MB；当前校验脚本会在单文件超过 10 MB 时给出警告，超过 100 MB 时阻止。

## 冲突

如果打开条目后远端已经有人改过，Sveltia 会阻止静默覆盖。先重新载入、比较差异，再保存。

## 自托管版本

后台脚本固定为 `@sveltia/cms@5.18.0`，放在 `public/admin/vendor/`，包括主包、按需加载的 chunks 和许可证。

- 版本与主包 SHA-256：`public/admin/vendor/version.json`
- 升级：`pnpm admin:sync`，之后再跑 `pnpm verify`
- 当前主包 SHA-256：`6cbd2b6e1a67829ae164abe385ffb42ff951b29f2fafff8f8316bbb262f7a0f1`

自托管是为了后台在离线或中国网络下也能加载；升级前先在本地分支验证。

## PSD / Figma 导入 Notes

后台顶部的上传图标会打开本地导入页（也可以直接访问 `/admin/import/index.html`）。它只在 `pnpm dev` 本地开发服务器上工作：

- **PSD**：读取可编辑文字图层，字号最大的文字作为标题；其余文字按位置生成段落；PSD 合成图作为草稿封面。栅格化文字无法还原，图片图层当前只作为封面/预览，不自动拆进正文。
- **Figma**：输入文件链接和只读 token，选择画板后读取文字和图片；图片按位置插进正文。token 只在本次请求里发送，不保存。
- 解析结果先保存为 Notes **草稿**；不会自动发布，也不会还原整页布局。保存位置是 `src/content/notes/<slug>/index.md`。
- 线上静态后台没有解析接口，会显示“需要 `pnpm dev`”的提示。

详见 [design-import.md](design-import.md)。

## 设计稿

设计稿仍可以放到 `docs/design-references/`，由开发者转成新的组件或 `variant`；导入工具只负责 Note 正文，不负责整页设计还原。

## 已验证与未自动化项

2026-12-23 在本地生产构建上验证：

- `/admin/index.html` 登录页可见，Sveltia 主包和 chunks 全部从本地加载，无 404。
- 使用本机 `gh` 令牌在 GitHub 模式下读取 `rebuild/astro` 分支成功；当前为 17 个作品、7 篇 Notes、7 个职业、3 个页面、1 个站点设置。
- 后台“新建 Note”表单和字段加载正常。
- 2026-12-23 本地验证了 PSD 导入：`班服2.psd` 解析出 4 个文字图层，生成草稿后保存为 `src/content/notes/qa-design-import-test/index.md`，随后删除测试稿。导入页的 Figma 解析用 mock API 验证了画板列表、文字顺序和图片下载路径。

本地文件夹选择（`showDirectoryPicker`）需要真实 Chromium 窗口，无法在无头自动化里完成；GitHub 模式的写入保存也留在人工验收，不在本次自动化里提交测试内容。
