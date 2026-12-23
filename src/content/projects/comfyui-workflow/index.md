---
slug: "comfyui-workflow"
title: ComfyUI 工作流 / MOSS 多图合成与 Anima 线稿
year: 2026
type: 个人实验 / 工作流搭建
status: published
featured: false
order: 8
roles:
  - ai
cover: ./cover.png
coverAlt: 本地 ComfyUI 工作流生成的蓝发黄眼动漫角色插画
summary: 把线稿、多图参考、角色起稿和精修拆成可复用的 ComfyUI 工作流。
roleOverrides:
  - role: ai
    summary: 自建/整理 11 个 ComfyUI 工作流：Anima 线稿优化、MOSS 插画、多图换装与风格/动作参考、Qwen 起稿 + MOSS 精修、RealVisXL 产品图。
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
credits:
  - name: ComfyUI / MOSS-Image / Anima / RealVisXL / Qwen
    role: 工具与模型
  - name: 本机 ComfyUI 工作流输出
    role: 画廊图像
links: []
outcome: 已保存 11 个工作流 JSON，覆盖线稿、多图换装、风格/动作参考、Qwen 起稿 + MOSS 精修和 RealVisXL 产品图。
---

## 项目

这不是单张图的生成记录，而是一组可以在本机重复使用的 ComfyUI 工作流。我把参考图、起稿、精修和风格/动作条件拆成不同节点链，再用工作流名标明用途和版本。

## 工作流范围

- **线稿与插画**：`21_线稿优化_Anima_修好版`、`30_MOSS插画_MOSS-Image_Base`、`31_Anima文生图_正确接法`。
- **多图参考**：`32a_多图_换装`、`32b_多图_风格参考`、`32c_多图_动作参考`。
- **起稿与精修**：`32_MOSS多图合成_Qwen起稿_MOSS精修`，把 Qwen 起稿和 MOSS 精修接成两段。
- **通用与产品**：`33_通用_自由提示词_参考图或文生图`、`34_产品图_RealVisXL写实`、`40_复刻_OneObsession_Anima` 两个版本。

## 我关注的部分

- 把“参考图”和“控制条件”放在工作流里，不靠每次临时改提示词。
- 起稿和精修分开，失败时能定位到是哪一段出了问题。
- 工作流 JSON 和输出目录分开保存，方便比较不同版本。

## 结果

本地保存了 11 个工作流 JSON，输出目录按 `MOSS`、`Anima`、`multi`、`product` 等用途分类。画廊里的图像都来自这些工作流；它们是 AI 生成图，不是手绘作品。
