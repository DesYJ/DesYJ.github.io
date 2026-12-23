# Spec Delta

## Purpose

让 DesYJ 在本地通过浏览器管理站点内容，并以带版本历史的 Git 提交发布到 GitHub Pages，同时把后台能力限制在可控的结构化编辑范围内。

## ADDED Requirements

### Requirement: 后台需要鉴权

`/admin` SHALL 加载编辑后台；未获得有效 GitHub 凭据或未选择本地项目目录时，用户只能看到登录/选择界面，不能读取或修改内容。

#### Scenario: 未登录访问后台

- **WHEN** 访客打开 `/admin/index.html` 且没有有效凭据
- **THEN** 页面显示登录或“选择本地目录”界面，不显示任何内容条目

### Requirement: 本地文件与 GitHub 两种工作模式

后台 SHALL 支持本地仓库文件模式和 GitHub 仓库模式；本地模式只读写本机文件，GitHub 模式只通过有写权限的凭据读写远端仓库，并在保存后显示提交结果。

#### Scenario: GitHub 模式保存成功

- **WHEN** 用户在 GitHub 模式修改一篇文章并保存
- **THEN** 后台显示一个指向远端仓库的提交结果，且不修改本机未选择的仓库

### Requirement: 管理内容类型

后台 SHALL 提供职业页、项目、Notes、页面、站点设置和媒体六类内容；用户 SHALL 能新建、编辑、复制和删除条目，并设置 draft 或 published 状态。

#### Scenario: 新建项目

- **WHEN** 用户在项目管理中新建一个已填写标题、封面和所属职业的项目
- **THEN** 新项目保存为独立条目，并可在对应职业页的排序列表中被选择

### Requirement: 结构化页面搭建

页面内容 SHALL 以预设 section 块序列保存；后台 SHALL 允许添加、删除、复制、排序块，并在支持块内切换预设版式变体；后台不得新增未注册的块类型或写入任意 HTML/代码。

#### Scenario: 调整首页顺序

- **WHEN** 用户把首页的“精选作品”块拖到“职业入口”块之前并保存
- **THEN** 公开首页按新的块顺序渲染，两个块的内容不丢失

### Requirement: 项目关联多个职业

项目后台 SHALL 提供职业多选关系；角色页的展示顺序由职业配置中的项目顺序决定，项目可填写针对某个职业的覆盖简介。

#### Scenario: 修改项目归属

- **WHEN** 用户取消项目对“绘画”的关联并保存
- **THEN** 该项目从绘画角色页消失，但在其他已关联职业页中保持不变

### Requirement: 富文本与媒体编辑

文章和项目正文 SHALL 支持标题、段落、列表、链接、图片和代码块；图片字段 SHALL 支持 alt 文本；后台 SHALL 能上传图片并在媒体库中复用。

#### Scenario: 插入带 alt 的图片

- **WHEN** 用户在正文中插入一张图片并填写 alt 文本
- **THEN** 保存后的内容保留图片路径和 alt 文本，公开页输出对应的 `img` 元素

### Requirement: PSD / Figma 设计稿导入 Notes

本地后台 SHALL 提供设计稿导入入口，把 PSD 或 Figma 画板中的文字与图片提取为 Notes 草稿。导入 SHALL 只生成本地草稿，不自动发布，也不还原整页布局；线上静态后台没有解析接口时 SHALL 提示需要本地 `pnpm dev`。

#### Scenario: 导入 PSD 文字

- **WHEN** 用户在本地导入一个包含可编辑文字图层的 PSD
- **THEN** 系统读取文字、按字号选标题，并把结果写入 `src/content/notes/<slug>/index.md`，状态为 draft

#### Scenario: PSD 文字已栅格化

- **WHEN** PSD 没有可编辑文字图层
- **THEN** 系统生成带警告的草稿，不声称已经还原文字

#### Scenario: 导入 Figma 画板

- **WHEN** 用户提供 Figma 文件链接、只读 token 并选择画板
- **THEN** 系统提取文字与图片填充，保存为 Notes 草稿，token 不进入仓库或浏览器存储

### Requirement: 内容确认标记

作品、Notes、职业页和页面 SHALL 支持 `reviewed` 布尔字段，用于记录用户是否核对或改写过该页。本地后台 SHALL 提供内容确认面板，列出每类条目的确认状态并允许切换；标记 SHALL NOT 改变发布状态。

#### Scenario: 标记一个项目已确认

- **WHEN** 用户在内容确认面板勾选一个作品
- **THEN** 对应 Markdown 写入 `reviewed: true`，刷新后仍显示已确认

#### Scenario: 只看未确认

- **WHEN** 用户切换到“未确认”筛选
- **THEN** 面板只显示 `reviewed` 不为 true 的条目

#### Scenario: 线上后台标记

- **WHEN** 用户在线上后台打开一个作品并勾选“内容已确认”
- **THEN** 该作品保存 `reviewed: true`；面板汇总功能仍只在本地 `pnpm dev` 可用

### Requirement: 保存前校验

后台 SHALL 在保存前校验必填字段、slug 唯一性、有效职业引用和日期格式；校验失败时 SHALL 阻止保存并指出出错字段。

#### Scenario: slug 冲突

- **WHEN** 用户新建的文章使用了已存在的 slug
- **THEN** 后台拒绝保存并显示 slug 已被占用的错误

### Requirement: 保存不静默覆盖远端变更

当远端条目在打开后已被其他提交修改时，后台 SHALL 阻止静默覆盖，并提示用户先处理冲突或重新载入。

#### Scenario: 远端条目已变化

- **WHEN** 用户打开条目后远端出现更新，再点击保存
- **THEN** 后台显示冲突提示，不写入覆盖版本

### Requirement: 本地预览页

本地开发服务器 SHALL 提供公开站预览；保存内容后，对应列表页或详情页可以在刷新后看到变化，预览不要求先部署到 GitHub。

#### Scenario: 本地查看文章

- **WHEN** 用户在本地后台修改一篇文章并保存，然后打开本地文章的详情 URL
- **THEN** 刷新页面后显示修改后的标题和正文
