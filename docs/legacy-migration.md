# 旧博客迁移清单

## 旧站基线

- 线上地址：https://desyj.github.io/
- 发布仓库：`DesYJ/DesYJ.github.io`
- 备份时 `main` HEAD：`047676997a86048d9019cf2bdb789d146c8f0b67`
- 旧站发布方式：GitHub Pages `legacy`，从 `main` 根目录构建
- 旧站备份：标签 `legacy-hexo-2025-04-20`、分支 `legacy-hexo-2025-04`
- 本地 Hexo 源工程：`F:\blog\Hexo`（只读引用，不修改）

## 六篇独立文章

| 标题 | 旧 URL | 本地源文件 | 处理 |
|---|---|---|---|
| 3.30月记 | `/2025/03/30/3-30月记/` | `source/_posts/3.30月记.md` | 保留旧路径，标记存档 |
| 4.20酒沫甘 | `/2025/04/20/4-20酒沫甘/` | `source/_posts/4.20酒沫甘.md` | 保留旧路径，标记存档 |
| Hello World | `/2025/03/16/hello-world/` | `source/_posts/hello-world.md` | 保留旧路径，标记存档 |
| 独立游戏管理心得 | `/2025/03/18/Managing-an-Indie-Game/` | `source/_posts/Managing an Indie Game.md` | 保留旧路径，标记存档 |
| Markdown学习笔记 | `/2025/03/16/Markdown-notes/` | `source/_posts/Markdown_notes.md` | 保留旧路径，标记存档 |
| Sucklood(嗜血)游戏开发日志 | `/2025/03/17/sucklood/` | `source/_posts/sucklood.md` | 保留旧路径，标记存档 |

## 重复页

旧站多出的第七篇为空标题重复页：

`/2025/04/20/4-20酒沫甘-4-20酒沫甘-1d4118a3a1f78078a12ce3bb22ccae77/`

处理：生成 `noindex` 跳转页，指向《4.20酒沫甘》正文章节；不创建第七篇内容。

## 图片引用（9 张）

这些图片原本引用 `https://raw.githubusercontent.com/DesYJ/img/...`，迁移时下载到 `public/media/legacy/`，Markdown 改为本地地址：

1. `dotpict_animation_霜叶_待机.gif`
2. `dotpict_animation_霜叶_劈砍.gif`
3. `dotpict_animation_霜叶_下蹲.gif`
4. `dotpict_animation_霜叶_走路.gif`
5. `J_S女鹅新服_第三版_去除部分噪点.jpg`
6. `地雷瑞瑞.png`
7. `小教主.png`
8. `FAKEYOU.png`
9. `Project_Plan.png`

原图地址来源仓库：https://github.com/DesYJ/img

## 迁移检查

- [x] 六篇文章标题与本地源稿一一对应
- [x] 图片引用清单为 9 条
- [x] 迁移后逐篇检查正文、代码块、链接和图片
- [x] 六篇旧 URL 在本地构建中返回 200
- [x] 重复页跳转且不进入 Notes 列表

迁移日期：2026-12-23。旧站备份分支 `legacy-hexo-2025-04` 和标签 `legacy-hexo-2025-04-20` 已推送。
