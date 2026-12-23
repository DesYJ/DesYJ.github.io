---
slug: "attention-tray-ui"
title: 注意力账本 AttentionTray
year: 2026
type: 个人项目
status: published
featured: true
order: 4
roles:
  - ui
  - code
cover: ./cover.png
coverAlt: 注意力账本深色桌面面板与时间线
summary: 常驻托盘的 Windows 注意力记录工具，把一天的时间流向变成可见的数据和界面。
roleOverrides:
  - role: ui
    summary: 深色面板、主题包、悬浮计时器和设置窗口组成的一套桌面界面。
  - role: code
    summary: C# / WPF 桌面工具，处理窗口追踪、计时、主题系统和本地数据。
gallery:
  - image: ./theme-custom.png
    alt: 注意力账本使用自定义主题后的界面
    caption: 主题包切换后的面板、卡片与顶部指标。
  - image: ./custom-category.png
    alt: 注意力账本自定义分类界面
    caption: 分类、应用时长和浏览器域名的可视化。
  - image: ./mini-timer.png
    alt: 桌面悬浮计时器
    caption: 桌面悬浮计时器：在专注时保持低打扰的存在。
tools:
  - C#
  - .NET 10
  - WPF
  - WinForms
  - Windows
credits:
  - name: 个人项目
    role: 设计 / 开发
links: []
outcome: 把“时间去哪了”从模糊感受变成可查看、可分类、可回看的桌面工具。
---

## 项目

注意力账本是一个常驻 Windows 托盘的桌面小工具。它记录前台窗口、应用和浏览器域名，把一天的注意力流向拆成类别、时间线和总量；同时提供限时任务、漂移提醒、离开登记和桌面悬浮计时器。

## 界面

界面采用深色底和低饱和的面板层级：

- 顶部是活跃、专注、娱乐、离开和切换次数五个指标。
- 左侧是注意力分类、应用时长和浏览器域名。
- 右侧是限时任务和离开/挂机。
- 底部是每小时的时间线。
- 悬浮计时器用更小的尺寸保持专注任务的可见性，不抢焦点。

## 实现

项目使用 C#、.NET 10、WPF 和 WinForms。界面之外，工具还处理主题包、设置窗口、分类规则和本地记录。截图来自真实运行窗口。

## 为什么做

原本想学 Unity 的某个功能，回过神两小时已经没了。这个工具希望让“时间去哪了”有据可查，而不是只靠回忆。
