---
slug: "yolo26-vehicle-detection"
title: 道路车辆检测与计数系统
year: 2026
type: 课程项目 / 小组
status: published
featured: true
order: 5
roles:
  - code
  - ui
  - ai
cover: ./cover.png
coverAlt: 车辆检测与计数系统桌面窗口
summary: 用 YOLO26 与多目标跟踪，把道路视频里的车辆检测、分类和越线计数集中到一个桌面界面。
roleOverrides:
  - role: code
    summary: 从数据、训练、ONNX 到 WPF 界面的课程项目，覆盖检测、跟踪与越线计数链路。
  - role: ui
    summary: 检测结果、计数、参数与状态集中在同一个可操作窗口。
  - role: ai
    summary: YOLO26 微调、置信度/NMS/输入尺寸对比与训练评测；mAP50 0.7228，mAP50-95 0.5649。
gallery: []
tools:
  - Python
  - YOLO26
  - ONNX Runtime
  - C#
  - .NET 8
  - WPF
  - OpenCV
credits:
  - name: 2024 级本科人工智能 5 班 第 3 组
    role: 课程项目
links: []
outcome: 模型、计数链路与桌面界面都留下了可复查的实验和演示记录。
---

## 项目

这是一个课程项目：基于 YOLO26 与多目标跟踪做道路车辆检测与越线计数。系统覆盖四类车辆、检测与计数链路、桌面端界面、训练与评测记录。

## 主要结果

- 四类测试 mAP50 `0.7228`，mAP50-95 `0.5649`。
- 越线计数真值 116 辆、系统 91 辆，MAE 13.75。
- 23 项单元测试通过。
- WPF 桌面端把图片检测、视频计数、评测和设置放在同一个窗口。

## 界面

界面把输入画面、检测框、参数、检测结果和运行状态放在一起。左侧是图像/视频区域，右侧是模型、阈值、NMS、输入尺寸与结果摘要；检测结果用不同颜色区分车辆类别。

## 反思

指标里仍然有漏检、多计和 CPU 推理延迟问题。这个项目保留这些真实结果，不把它们藏在展示图后面。
