# Spec Delta

## Purpose

以可验证、可回滚的方式把新站构建并发布到 GitHub Pages 用户站，同时保护旧站备份、仓库历史和线上地址。

## ADDED Requirements

### Requirement: 仓库包含可复现的源码

站点仓库 SHALL 包含 Astro 源码、内容文件、构建配置和包管理锁文件；在具备 Node 22.23+ 与 pnpm 的环境中，从干净克隆执行 `pnpm install && pnpm build` SHALL 生成完整的静态输出。

#### Scenario: 干净环境构建

- **WHEN** 维护者在一个没有旧依赖缓存的新目录克隆仓库并执行安装与构建
- **THEN** 构建成功，生成包含首页、角色页、项目页和 Notes 的静态输出

### Requirement: 分支构建不发布

非默认分支和拉取请求 SHALL 只运行内容校验、类型检查和构建检查，不得部署到生产 GitHub Pages；检查失败必须让流程失败。

#### Scenario: 分支内容错误

- **WHEN** 一个功能分支缺少文章必填字段并推送
- **THEN** CI 校验失败，生产站点保持不变

### Requirement: 主分支自动发布

每次默认分支通过检查后，GitHub Actions SHALL 构建并部署到 GitHub Pages；站点继续使用 `https://desyj.github.io/`，并保持 HTTPS。

#### Scenario: 合并到主分支

- **WHEN** 新站改动合并到默认分支并触发工作流
- **THEN** 工作流在 GitHub Pages 允许的 10 分钟部署时限内完成，根地址返回 200

### Requirement: 切换发布方式前备份旧站

在把 GitHub Pages 发布方式从旧的 `Deploy from a branch` 切换到 GitHub Actions 之前，旧站快照 SHALL 已保存为独立分支或标签，且备份可检出。

#### Scenario: 切换前检查

- **WHEN** 维护者准备修改 Pages 设置
- **THEN** 仓库中已有可检出的旧站备份引用，且该引用指向切换前的静态站点

### Requirement: 可回滚发布

仓库 SHALL 保留旧站备份和可定位的历史部署版本；新站部署失败或内容严重异常时，维护者 SHALL 能按文档恢复到上一版或旧站。

#### Scenario: 新站出现严重回归

- **WHEN** 新站上线后发现关键页面不可用
- **THEN** 维护者可以回退到上一版部署或旧站备份，并在文档中记录操作结果

### Requirement: 发布后烟测

发布流程或发布检查清单 SHALL 验证首页、六个角色页、至少一个项目页、六篇旧文章的旧 URL、Notes、About、404 页、RSS 和站点地图的可访问性。

#### Scenario: 发布后检查

- **WHEN** 部署完成
- **THEN** 上述页面返回预期状态，关键链接不出现 404

### Requirement: 遵守 GitHub Pages 限制

站点源仓库和发布产物 SHALL 保持在 1 GB 限制内；单个文件不得超过 100 MB；长视频不得放入仓库；构建与部署时间不得超过 10 分钟。

#### Scenario: 大文件检查

- **WHEN** 维护者添加一个超过 100 MB 的视频文件
- **THEN** 媒体检查阻止提交并提示改用外链

### Requirement: 仓库不包含密钥

仓库、构建产物和后台配置 SHALL 不包含 GitHub 令牌、OAuth secret、私钥或其他访问凭据；后台凭据只保存在用户浏览器或本机受保护位置。

#### Scenario: 检查提交内容

- **WHEN** 检查站点仓库和构建输出
- **THEN** 未发现可用于写入 GitHub 仓库的令牌或 secret

### Requirement: 维护文档

仓库 SHALL 提供中文 README，说明本地开发、后台登录、内容新增、发布流程、旧站回滚、媒体限制和已知限制。

#### Scenario: 新维护者接手

- **WHEN** 另一个维护者阅读 README
- **THEN** 可以按步骤启动本地站点、打开后台并完成一次不发布的本地保存
