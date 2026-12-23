# Design System

## 方向

**Night Gallery**：深色舞台、纸白作品画框、单位置强调色。作品是主角，UI 是展陈，不是装饰。

- 背景：`#0b0c0f`
- 表面：`#12141a` / `#181b23`
- 纸白画框：`#f2efe7`
- 正文：`#d8d8d8`
- 次要文字：`#8b8f98`
- 更暗文字：`#666b75`
- 线：`rgba(255,255,255,0.12)` / `rgba(255,255,255,0.22)`

## 职业强调色

| 角色 | key | 色值 |
|---|---|---|
| UI / 视觉设计 | `cyan` | `#57d6ff` |
| 动画 / 动态 | `coral` | `#ff7a6b` |
| 3D / 建模 | `amber` | `#ffb347` |
| 绘画 / 插画 | `yellow` | `#f2d16b` |
| 代码 / 技术 | `lime` | `#b7f26d` |
| 平面 / PS 排版 | `violet` | `#9d8cff` |
| AI / 调优与工作流 | `mint` | `#67e8c7` |

颜色只在编号、标签、悬停和局部线条上出现，不大面积铺底。

## 字体

- 标题/数字：`Archivo Variable`（自托管）
- 标签/等宽：`JetBrains Mono Variable`（自托管）
- 中文回退：`Noto Sans SC`、`PingFang SC`、`Microsoft YaHei`
- 中文正文没有引入额外中文字体包，避免几 MB 的字体下载。

## 间距与布局

- 最大内容宽度：`1560px`
- 页边距：`clamp(1.25rem, 4vw, 4.5rem)`
- 常规 section 纵向间距：`clamp(4.5rem, 9vw, 9rem)`
- 页头高度：`4.5rem`（手机 `4rem`）
- 首页 Hero：左右双栏；没有精选图时切为单栏
- 角色页：2 列项目网格
- 作品页：12 栏马赛克 / 3 列网格 / 列表三种变体
- 手机断点：`1049px`（导航）、`980px`、`760px`、`540px`

## 组件

- `Header` / `Footer` / `BaseLayout`
- `SectionHeader`
- `RoleRow`
- `ProjectCard`
- `Media` / `MediaFrame` / `MediaFacade`
- `Tag`
- `blocks/*`：Hero、RoleIndex、FeaturedWork、Statement、Process、Quote、NotesStrip、AboutStrip、Contact、MediaBreak、Timeline、Toolkit

## 动效

- 页面进入：`page-in`，轻微上移 + 淡入。
- 滚动出现：`.reveal` 由 IntersectionObserver 添加 `.is-visible`，每项最多延迟约 70 ms。
- Hero 主图：`float-soft` 极慢漂浮。
- 角色行：缩略图亮起、轻微位移、箭头右移。
- 项目卡片：图片轻微放大、画框阴影加深。
- 跑马灯：`ticker`，只用于技能/角色标签，不承载关键信息。
- 外部视频和 3D：点击 facade 后才插入 iframe，首屏不加载第三方 iframe。
- `prefers-reduced-motion`：关闭漂移、跑马灯、进入位移和过渡；内容仍完整可见。

## 版式变体

- `featuredWork.variant`: `mosaic` / `grid` / `list`
- `mediaBreak.variant`: `contained` / `full`

新增变体必须由开发者在组件里实现，再在 Sveltia 字段里提供选项；后台不能运行时生成样式。
