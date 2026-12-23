---
slug: "comfyui-workflow"
title: ComfyUI 工作流库 / 两个本地安装
year: 2026
type: 个人实验 / 工作流搭建
status: published
featured: false
order: 8
roles:
  - ai
cover: ./cover.png
coverAlt: ComfyUI 工作流库封面，标注 31 个便携版工作流、11 个 MOSS 工作流和 10 个分类
summary: 两个本地 ComfyUI 安装共 42 个工作流 JSON，按线稿、上色、打光、三视图、3D、局部修复和插画分类。
roleOverrides:
  - role: ai
    summary: 整理 31 个便携版 + 11 个 MOSS 版 workflow JSON；覆盖线稿、上色、打光、三视图、3D、局部修复、参考图控制和插画。
gallery:
  - image: ./qwen-draft.png
    alt: Qwen 起稿阶段的蓝发黄眼角色全身立绘
    caption: Qwen 起稿：先确定角色轮廓、服装和构图。
  - image: ./moss-illustration.png
    alt: MOSS 插画基础工作流生成的黑发黄眼角色正面设定
    caption: MOSS 插画基础工作流：正面角色设定。
  - image: ./anima.png
    alt: Anima 线稿优化工作流生成的狐耳角色夜景插画
    caption: Anima 线稿优化：夜景、篝火与狐耳角色。
  - image: ./product.png
    alt: RealVisXL 产品图工作流生成的黑色刀具
    caption: RealVisXL 产品图：同一套节点思路切到产品摄影。
tools:
  - ComfyUI
  - MOSS-Image
  - Anima
  - RealVisXL
  - Qwen
  - NoobAI
  - ControlNet
  - IPAdapter
  - Pixal3D
  - Hunyuan3D
credits:
  - name: ComfyUI / MOSS-Image / Anima / RealVisXL / Qwen
    role: 工具与模型
  - name: 本机 ComfyUI 工作流输出
    role: 画廊图像
links: []
outcome: 两个安装共 42 个 workflow JSON：31 个在便携版、11 个在 MOSS 版；含重复，但覆盖线稿到 3D 的完整流程。
---

## 项目

这不是单张图的生成记录，而是两个本地 ComfyUI 安装里整理出来的工作流库：一个便携版有 31 个 JSON，MOSS 版有 11 个，合计 42 个；其中有重复，但覆盖了从线稿到 3D 的完整链路。

## 工作流范围

- **精致插画**：Anima 文生图、NoobAI 精修与 2 倍放大。
- **线稿与上色**：线稿提取/优化、平涂、颜色通道合成、弱线稿修复。
- **打光与灰稿**：法线重打光、灰稿可控叠加。
- **三视图与 3D**：三视图结构控制、Pose Studio、参考图转三视图、Pixal3D、Hunyuan3D。
- **局部修复与参考图**：手部局部修复、Qwen 多图参考、ControlNet、IPAdapter。
- **插画与产品**：MOSS 插画、Anima 复刻、RealVisXL 产品图。

## 我关注的部分

- 把“参考图”和“控制条件”放在工作流里，不靠每次临时改提示词。
- 起稿和精修分开，失败时能定位到是哪一段出了问题。
- 工作流 JSON 和输出目录分开保存，方便比较不同版本。

## 结果

便携版按 `00_精致插画`、`01_线稿与上色`、`02_打光与灰稿`、`03_三视图生成`、`04_三视图转3D`、`05_局部修复`、`06_参考图与控制`、`07_MOSS插画`、`99_杂项与备份` 分类；MOSS 版保留多图合成和 Qwen 起稿 + MOSS 精修等 11 个流程。画廊里的图像都来自这些工作流；它们是 AI 生成图，不是手绘作品。
