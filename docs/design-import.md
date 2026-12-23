# PSD / Figma → Note 草稿

这是一个**只在本地 `pnpm dev` 下工作**的设计稿导入功能。目标是把 PSD 或 Figma 博客画板里的文字、标题和图片提取成一条 **Notes 草稿**，之后继续在 Sveltia 后台编辑。它不还原整页布局，也不替代现有的结构化 section。

## 快速使用

1. 在项目根目录启动开发服务器：
   ```bash
   pnpm dev
   ```
2. 打开后台：
   <http://localhost:4321/admin/index.html>
3. 登录后点顶部工具栏的 **上传图标**（悬停提示“导入 PSD / Figma”），或直接打开：
   <http://localhost:4321/admin/import/index.html>
4. 选择 **PSD 文件** 或 **Figma 链接**，解析后检查标题、摘要、正文和封面。
5. 点 **保存为 Notes 草稿**。文件会写到：
   - `src/content/notes/<slug>/index.md`
   - 图片：`public/media/notes/<slug>/`
6. 回到后台的 **Notes** 集合继续编辑；确认 `status` 改成 `published` 后再提交到 GitHub。

> 线上静态后台也能打开导入页，但没有本地解析接口，页面会提示需要 `pnpm dev`。解析接口只在开发服务器存在，不会部署到 GitHub Pages。

## PSD 解析范围

- 读取 **可编辑文字图层**：标题、段落、字号和页面位置。
- 字号最大的文字作为标题；其余按从上到下、从左到右组织成段落和小标题。
- PSD 的合成图会保存为 Note 的 `cover` / 导入预览。
- **文字图层如果是栅格化的，无法还原**。导入会给出警告并生成一个占位草稿。
- 当前版本不把 PSD 图片图层自动拆进正文；它们只作为封面/预览。图片需要在后台手动补充，或改用 Figma 的画板解析。
- 解析器不修改源 PSD/PSB。

## Figma 解析范围

- 需要 Figma 只读 token（`figd_...`）。token 只在本次请求里发送到本机接口，不写仓库，也不存浏览器存储。
- 先读取文件里的画板列表，再选择一个画板解析。
- 读取画板里的 `TEXT` 节点和图片填充节点；图片会下载到 `public/media/notes/<slug>/`，并按阅读顺序插进正文。
- 最多导出 10 张图片；图片会缩放为 JPEG。
- 文字读取依赖 Figma 文字节点；如果画板没有可编辑文字，也会给出警告。

## 说明与边界

- 输出的是 **Note 正文**，不是首页/项目页的 section 布局。
- 不是“把设计稿直接变成网页”。版式仍是博客模板，解析结果只是文字和图片。
- 解析结果先保存为 **草稿**，不会触发发布；需要人工检查和修改后改为 `published`。
- PSD 文件上限 250 MB；超大会在本地接口拒绝。
- 本地接口只能在本机访问；不要把 `pnpm dev` 暴露到外网。

## 文件位置

- 解析与草稿生成：`scripts/design/parse-design.mjs`
- 本地接口与保存：`scripts/design/import-server.mjs`
- 导入页面：`public/admin/import/index.html`
- 后台入口注册：`public/admin/index.html`
- Vite 开发服务器接入：`astro.config.mjs`

## 依赖

```bash
pnpm add ag-psd @napi-rs/canvas
```

- `ag-psd`：读取 PSD 图层与文字。
- `@napi-rs/canvas`：ag-psd 解码图像数据所需的 canvas。
- `sharp`：已有的图片处理依赖，用于预览、图片导出和压缩。

## 常见问题

- **导入页一直显示“需要 pnpm dev”**：确认是从 `http://127.0.0.1:4321` 打开，而不是 GitHub Pages 线上地址。
- **PSD 解析后正文为空**：文字很可能已栅格化。请在 Photoshop 里保留文字图层，或改用 Figma。
- **Figma 读取失败**：检查 token 是否过期、是否有文件读取权限，以及链接是否来自 `/design/` 或 `/file/`。
- **保存提示已存在**：换一个 `URL 标识`；系统不会覆盖已有 Note。
