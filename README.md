# DesYJ Portfolio

喻绝（DesYJ）的个人作品集与笔记。线上地址：<https://desyj.github.io/>。

公开站使用 **Astro 7** 静态输出，内容通过 **Sveltia CMS** 在本地 `/admin` 编辑；内容文件是唯一事实源，保存后走 GitHub 提交，由 GitHub Actions 构建并发布到 GitHub Pages。

## 本地开始

要求：Node `22.23+`、pnpm `11`。

```bash
pnpm install
pnpm dev
```

- 公开站：<http://localhost:4321/>
- 本地后台：<http://localhost:4321/admin/index.html>
- 内容校验：`pnpm validate:content`
- 类型检查：`pnpm check`
- 完整验证：`pnpm verify`
- 本地预览生产构建：`pnpm build && pnpm preview`

`pnpm-workspace.yaml` 将 `minimumReleaseAge` 设为 `0`，因为 Astro 7.4.x 的部分 Shiki 依赖发布时间较新；CI 安装的是已提交并审查过的 lockfile。升级依赖时请人工检查变更。

后台的两种工作模式、GitHub 令牌权限和保存语义见 [docs/admin.md](docs/admin.md)。

## 内容放在哪里

| 内容 | 路径 |
|---|---|
| 职业页 | `src/content/roles/*.md` |
| 作品 | `src/content/projects/<slug>/index.md` 和同目录图片 |
| Notes | `src/content/notes/<slug>/index.md` |
| 首页 / About / Contact | `src/content/pages/*.json` |
| 站点设置、邮箱、社交、CV | `src/content/site/site.json` |
| 旧站图片 | `public/media/legacy/` |
| 站点级图片 / OG / CV | `public/media/site/` |
| Sveltia 后台 | `public/admin/` |

页面区块和后台字段的对应关系见 [design.md](openspec/changes/add-desyj-portfolio/design.md)。当前支持 12 种 section：`hero`、`roleIndex`、`featuredWork`、`statement`、`process`、`quote`、`notesStrip`、`aboutStrip`、`contact`、`mediaBreak`、`timeline`、`toolkit`。

## 发布

- 日常小改动：在本地后台保存，把状态设为 `published` 后会提交到 `main` 并触发 `Deploy to GitHub Pages`。
- 大改动：在分支上改，先跑 `pnpm verify`，再走 PR；合并后看 Actions。
- 旧站备份：标签 `legacy-hexo-2025-04-20`、分支 `legacy-hexo-2025-04`。
- 发布、Pages 切换和回滚步骤见 [docs/release.md](docs/release.md)。

首次推送 `.github/workflows` 时，`gh` 令牌需要 `workflow` 权限；可运行：

```bash
gh auth refresh -h github.com -s workflow
```

## 设计系统

视觉方向是 Night Gallery：深色舞台、纸白作品画框、每个职业一个强调色。颜色、字体、间距、组件和动效约定见 [docs/design-system.md](docs/design-system.md)。

后台只做结构化排版：增删、排序 section，切换预设变体，编辑字段和媒体。它**不做**任意像素级拖拽；PSD/Figma 解析现在通过本地 `pnpm dev` 的导入工具，把文字和图片提取为 **Notes 草稿**，不还原整页布局。详见 [docs/design-import.md](docs/design-import.md)。

## 已知限制

- 第一版中文；英文内容与语言切换留到后续，不在导航里显示无效入口。
- 长视频使用 B站 / YouTube 外链，3D 使用外部平台嵌入；仓库只放优化后的图片和短素材。
- GitHub Pages 在国内访问可能不稳定；后续可加自定义域名和 CDN。
- CV 已发布：`public/media/site/cv.pdf`，由 `scripts/cv/resume.html` 生成，运行 `pnpm make:cv` 更新。PDF 包含电话、邮箱和作品集链接，不包含家庭住址、出生年月和学号。
- 首页/About 的默认分享图和 OG 画框已停用；等你确定新的分享图后再填 `site.ogImage`。项目页仍使用各自封面。
- 真实项目首版来自本地已有工程（详见 [docs/content-inventory.md](docs/content-inventory.md)），上线前建议本人复核措辞和授权。
- 当前作品重心是真实插画（桃瑞斯商单、太刀使商单、Фростлиф 等）和角色/游戏项目；ComfyUI 项目封面已改为工作流库信息图，AI 输出图在项目页标注为 AI 生成。
- PSD/Figma 导入是本地工具：先 `pnpm dev`，再打开 `/admin/import/index.html`，或点后台顶部的上传图标。它生成 Notes 草稿，不会发布，也不会还原整页布局。
- 内容确认面板也是本地工具：先 `pnpm dev`，打开 `/admin/review/index.html` 或点后台的 checklist 图标。每个作品/Note/职业页/页面可在 `内容已确认` 字段标记；线上后台可直接改字段，但没有汇总面板。
- 线上后台可从任意电脑用 GitHub fine-grained token 登录编辑；不需要本地项目或 `pnpm dev`。PSD/Figma 导入和内容确认汇总面板仍只在本地开发服务器可用。
- `K:\zyj\ae\霜叶padro_AME\5渲染.mp4` 有用户指出的图像变形问题，暂未公开；本地保留 AE 工程和静帧，等修好后或确认可标注展示时再加。

## 素材与署名

- 旧文章来自 `F:\blog\Hexo` 的 Hexo 原稿。
- 项目截图来自对应的本地工程；角色头像 `喻绝.vrm` 的许可要求为 personal non-profit, credit required，项目页已署名。
- 同人像素练习保留了《明日方舟》角色原型署名。
- Sveltia CMS 版本固定为 `5.18.0`，脚本与许可证在 `public/admin/vendor/`；升级使用 `pnpm admin:sync`。
