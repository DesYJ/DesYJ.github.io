---
slug: "moni"
title: Moni / 独立 2D 平台跳跃练习
year: 2026
type: 个人项目 / Unity 2D
status: published
featured: false
order: 14
roles:
  - code
  - painting
  - motion
cover: ./cover.jpg
coverAlt: Moni 像素角色站在灰色废墟背景前
summary: 独立完成的 Unity 2D 平台跳跃练习：移动、跳跃、碰撞、简单关卡和像素角色动画。
roleOverrides:
  - role: code
    summary: 独立完成角色移动、跳跃、碰撞检测、简单关卡，以及角色动画和背景的接入。
  - role: painting
    summary: 像素角色、废墟背景、道具与 walk/jump 切片。
  - role: motion
    summary: 角色行走与跳跃的帧动画；把动作拆成可循环和可触发的状态。
gallery:
  - image: ./bg.jpg
    alt: Moni 的废墟背景：灰色建筑与像素云
    caption: 背景：用低饱和灰与像素块把角色托出来。
tools:
  - Unity
  - C#
  - Aseprite
  - Photoshop
credits:
  - name: Des_YJ
    role: 策划 / 编程 / 美术 / 动画
links: []
outcome: 本地保留角色、背景、walk/jump 资源；当前页面展示的是资源与练习结果，不是完整游戏成片。
---

## 项目

一个个人 Unity 2D 平台跳跃练习。目标不是做大型游戏，而是把“角色设定 → 像素动画 → Unity 里能跑”的链路走一遍：移动、跳跃、碰撞、简单关卡，以及角色动画的状态切换。

## 我做了什么

- 用 Aseprite 画角色、背景和道具，拆成 walk / jump 的帧动画。
- 在 Unity 里实现移动、跳跃、碰撞和基础关卡。
- 把角色、背景和动画接进同一套 2D 场景，检查像素比例和移动手感。
- 这个项目也用于练习：美术资源怎样命名、切片和导出，才能让程序端接得比较顺。

## 现在的状态

本地保留了角色、背景和 walk/jump 切片；源码和可运行构建还没有上传到公开仓库，所以本页只展示资源与练习结果。
