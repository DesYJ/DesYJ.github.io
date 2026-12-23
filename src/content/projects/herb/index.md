---
slug: "herb"
title: 本草药鉴 / 中草药图像识别与使用指南
year: 2026
type: AI 竞赛 / 5 人团队
status: published
featured: true
order: 13
roles:
  - ai
cover: ./cover.jpg
coverAlt: 发光的绿色草药叶片与摊开的古籍
summary: 基于智能体的中草药图像识别与使用指南；团队项目，参与模型与演示系统整理。
roleOverrides:
  - role: ai
    summary: 团队项目：ConvNeXt-Tiny + MobileNetV2 双流骨干、两阶段迁移、对比学习与量化部署；项目报告记录 150 类、100 轮训练和约 15 MB 的量化模型。
gallery:
  - image: ./ui-home.png
    alt: 本草药鉴移动端界面：枸杞详情、基本信息和底部导航
    caption: 移动端界面：识别结果、药性信息与知识库入口。
  - image: ./ui-detail.png
    alt: 本草药鉴移动端界面：功效主治、用法用量和注意事项
    caption: 药材详情：功效、用法、注意事项和相关推荐。
  - image: ./accuracy.png
    alt: 本草药鉴各类别识别准确率条形图
    caption: 报告中的类别准确率图：不同药材差异明显，谷芽/麦芽是主要短板。
tools:
  - PyTorch
  - ConvNeXt-Tiny
  - MobileNetV2
  - React Native
  - FastAPI
credits:
  - name: 陈博轩、张粤爵、吴江东、吴振业、蔡嘉焕
    role: 项目成员
  - name: 周宏亮、韩英男
    role: 指导老师
links: []
outcome: 项目报告记录了 150 类数据、100 轮训练、准确率对比和移动端演示界面；未找到完整训练代码和可运行 APK，因此公开内容以报告与演示图为主。
---

## 项目

“本草药鉴”是一套面向中草药识别与知识查询的 AI 应用：用户拍照或上传药材图像，系统返回 Top-K 类别与概率，并给出药性、功效、用法和注意事项。

## 团队与我的参与

项目成员：陈博轩、张粤爵、吴江东、吴振业、蔡嘉焕。指导老师：周宏亮、韩英男。我参与了团队项目，具体分工以项目报告和团队记录为准；本页先按团队项目呈现，不把模型工作全部写成个人成果。

## 技术方案

- **双流骨干**：ConvNeXt-Tiny 主分支负责细粒度纹理，MobileNetV2 辅助分支负责端侧效率。
- **训练策略**：ImageNet-21K 预训练，两阶段迁移学习；报告记录 150 类、100 轮训练。
- **难辨药材**：引入孪生网络对比学习和 ArcFace 加性角间隔损失。
- **部署**：报告称量化后模型约 15 MB，移动端端到端推理目标 500 ms 以内。

## 画面

本页封面、移动端界面和准确率图来自项目演示 PPT；没有使用报告中与项目无关的照片、书籍封面或外部素材。
