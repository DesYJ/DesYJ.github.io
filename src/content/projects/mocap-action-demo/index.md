---
slug: mocap-action-demo
title: Mocap Action Demo / 动作识别与实时动捕系统
year: 2026
type: 课程项目 / 小组
status: published
reviewed: false
featured: true
order: 1
roles:
  - motion
  - modeling
  - code
  - ai
cover: unity-lighting.png
coverAlt: Unity 场景中由实时骨架驱动的 VRM 角色
summary: 把摄像头或视频里的骨架动作，实时映射到 Unity 里的 VRM 角色。
roleOverrides:
  - role: motion
    summary: 真人骨架驱动 VRM 角色，动作标签、置信度和场景表现同时工作。
  - role: modeling
    summary: Unity 6 + UniVRM 的角色表现与灯光调校，让虚拟角色在实时驱动下保持可读。
  - role: code
    summary: Python 识别端、UDP 联动与 Unity 展示端的完整链路。
  - role: ai
    summary: 用 MediaPipe 骨架特征做多分类器对比与超参数调整，保留 5 类自采初步模型和测试记录。
gallery:
  - image: ./unity-keypoints.png
    alt: VRM 角色身上叠加骨架关键点与动作标签
    caption: 骨架关键点、动作标签与 VRM 角色在同一个画面里。
  - image: ./unity-lighting.png
    alt: VRM 角色灯光调整前后对比
    caption: 灯光调参前后：曝光、Gamma、描边与画面可读性。
tools:
  - Python
  - MediaPipe
  - Unity
  - UniVRM
  - UDP
  - scikit-learn
credits:
  - name: 机器学习课程设计小组
    role: 课程项目
  - name: 喻绝 / DesYJ绝
    role: VRM 角色素材（personal non-profit, credit required）
  - name: MediaPipe / Unity / UniVRM
    role: 开源工具
outcome: 课程设计链路已跑通：Python 端完成识别与骨架发送，Unity 端完成 VRM 实时驱动。
---

## 项目

这是一个课程设计小组项目：用 MediaPipe 提取摄像头或视频中的 33 个人体骨架关键点，在 Python 端做特征、训练和动作分类，再通过 UDP 把骨架发送给 Unity，实时驱动 VRM 角色。

## 系统链路

- **识别端**：Python + MediaPipe，采集或读取视频，输出动作标签、置信度、FPS 和 33 点骨架。
- **联动层**：本机 UDP，Python 把骨架数据发送给 Unity 展示端。
- **展示端**：Unity 6 + UniVRM，加载 `喻绝.vrm`，让角色跟随骨架动作。
- **界面层**：Tkinter 桌面窗口，显示骨架、动作、置信度和采集状态。

## 我关注的部分

- 让“识别结果”和“角色表现”在同一个画面里可读，而不是只停留在控制台数字。
- 把实时骨架、动作标签和 VRM 角色放进同一套展示逻辑。
- 在 Unity 里调曝光、Gamma、描边和镜头，避免虚拟角色在深色场景中糊成一团。

## 结果

课程设计阶段完成了采集、特征、训练/比较、桌面应用和 Unity + VRM 联动演示；项目记录显示 51 项 pytest、5 类自采初步模型和端到端测试。当前展示图来自本地实机截图。
