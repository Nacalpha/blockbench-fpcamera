# 第一人称摄像机视角 (First Person Camera View)

Blockbench 插件。把预览相机移到一人称视线原点，按游戏窗口画幅裁切预览，也可以在场景里画出视野范围。

需要 Blockbench 5.1+。

## 下载

- [最新 Release](https://github.com/Nacalpha/blockbench-fpcamera/releases/latest)
- [直接下载 `first_person_camera.js`](https://github.com/Nacalpha/blockbench-fpcamera/releases/latest/download/first_person_camera.js)

![一人称视角](assets/first_person_view_2.png)
![角度菜单](assets/angle_menu.png)

## 用来做什么

- 看模型在一人称摄像机下的裁切效果
- 预览、编辑没有绑定在一人称手臂上的 Attachable 动画
- 一人称动画要分几个机位预览

插件只移动摄像机，不改模型实际的绑定关系。

## 功能

- 预览面板菜单（⋮）→ 角度 → 一人称位置。相机移到视线原点（默认 `(0, 27.41, 0)`，即 Blockbench 附着物预设的相机高度），朝 +Z，FOV 默认 70°
- 视口按 16:9 裁切，带裁切边框。用的是 Blockbench 5.1 起有的 `aspect_ratio` 角度预设；切到其他角度，完整视口就回来了
- 角度子菜单最后一项是「一人称视角设置」：
  - 画幅：16:9 / 16:10 / 21:9 / 4:3 / 自定义宽高。「自定义」排最后，选中才显示宽和高两个输入框，同在一行
  - 视线高度：默认 Blockbench 附着物预设 27.41（和原生 `Item 1st Person` 的相机高度一样），也可选 25.92（原版视线高度 1.62001 格）；选「自定义」才显示输入框
  - FOV：默认 70
  - 水平 / 竖直偏移：默认都是 0，单位同模型（16 = 1 格）。水平走 X 轴，竖直走 Y 轴；橙色视线线框跟着动
  - 显示裁切框：取消勾选后相机位置不变，只是不裁切
  - 显示视线线框：在场景里画橙色的一人称视野。视点前方 12 个单位（0.75 格）处是 16:9 的取景框，四角连到视点，框中心还有一个和视点一样的十字
  - 两个勾选框排在对话框最后
- 界面文本有简体中文、繁体中文和英文，跟随 Blockbench 的语言设置

![一人称视角设置](assets/settings_dialog.png)
![视线线框](assets/view_frustum.png)

## 安装

1. 从 [最新 Release](https://github.com/Nacalpha/blockbench-fpcamera/releases/latest) 下载 `first_person_camera.js`，再点 Blockbench 的 `文件` → `插件` → `从文件加载插件`
2. 或点 `文件` → `插件` → `从 URL 加载插件`，填这个地址：
   ```
   https://raw.githubusercontent.com/Nacalpha/blockbench-fpcamera/main/plugins/first_person_camera/first_person_camera.js
   ```
3. 或把仓库里的 [`plugins/first_person_camera/`](https://github.com/Nacalpha/blockbench-fpcamera/tree/main/plugins/first_person_camera) 整个文件夹放进 Blockbench 的插件目录（`--userData` 下的 `plugins/`）

> 插件 ID 要和文件名一致：`first_person_camera.js` → `first_person_camera`。
> Release 里只有 `first_person_camera.js`，想显示自定义图标就把仓库里的 [`icon.png`](https://github.com/Nacalpha/blockbench-fpcamera/blob/main/plugins/first_person_camera/icon.png) 放到同目录；没有图标不影响使用。
> 在 Blockbench 5.2.4（Windows）上测过。

## 使用

1. 打开任意项目（所有格式都行：Bedrock 附着物、Java 物品/实体、自由模型）
2. 预览面板右上角菜单（⋮）→ `角度` → `一人称位置`
3. 相机跳到视线原点，视口按 16:9（默认）裁切
4. 还要调的话，去 `角度` → `一人称视角设置`
5. 选 `初始角度` 之类的其他角度，就退出裁切

> 偏移方向：水平偏移走 Blockbench 的 X 轴（+X 为正），竖直偏移走 Y 轴（向上为正）。相机一直朝 +Z。

## 说明

- 插件只移动相机，模型不动。模型要是不在第一人称手持位置，画面里可能看不到它，这是正常的。
- 「显示视线线框」是 Blockbench 的 gizmo，截图和导出里不会出现（Blockbench 会通过 `Canvas.gizmos` 隐藏）。原生 `Item 1st Person` 模式下也照常显示。
- 需要 Blockbench 5.1+：裁切框用的是 5.1 引入的 `aspect_ratio` 角度预设和 `fixed_ratio` 样式。
- Blockbench 原生的 `Item 1st Person`（附着物一人称）动画模式会自己摆模型，用自己的相机预设（高度约 27.41，看项目类型）。本插件的预设和它并存，默认视线高度就是 27.41。
- 和 Dofes 的「附着物预览（bedrock_attachable）」不冲突，但两个都会改第一人称画幅；同时开的话，建议只用一边的视角。
- 原生裁切下，Blockbench 的 CSS3D 参考图像和标注可能不跟着裁切区域对齐。

## 开发

```
fpcamera/
├─ plugins/
│  └─ first_person_camera/
│     ├─ first_person_camera.js   # 插件本体，单文件，不需要构建
│     ├─ about.md                 # 插件详情页（插件商店格式）
│     ├─ icon.png
│     ├─ LICENSE                  # 随插件目录分发的许可证副本
│     └─ NOTICE                   # 随插件目录分发的第三方声明
├─ assets/                        # README 截图
├─ _dev/                          # 本地验证脚本和参考插件，已 gitignore
├─ LICENSE
├─ NOTICE
├─ package.json
└─ README.md
```

- 改完 `first_person_camera.js` 后，在 Blockbench 里点 `文件` → `插件` → `重新加载插件`（或 `Plugins.devReload()`）。
- 发到 [blockbench-plugins](https://github.com/JannisX11/blockbench-plugins) 时，`plugins/first_person_camera/` 的目录结构别改。Blockbench 只加载 js、about.md、icon.png，多出来的 `LICENSE` 和 `NOTICE` 不会被加载，但会跟着目录一起分发。
- `_dev/test/` 里有本地用的 CDP 验证脚本（起一个独立的 Blockbench 实例，查相机、画幅、线框、菜单、卸载和重载），不随插件发布。

## 许可

项目用 [Apache License 2.0](LICENSE)，源码、`about.md`、图标和文档都是这个许可。以下是大意，以 LICENSE 原文为准。

- 可以：商用、修改、再分发（含闭源）、专利授权
- 要做的：保留版权和许可声明（源码头部有 `SPDX-License-Identifier: Apache-2.0` 和版权行）；随分发附上 LICENSE；改过的文件注明改动；项目里有 NOTICE 的话要一起保留
- 不提供担保；不能拿原作者或 Blockbench 的名义背书（商标条款）

### 第三方声明

完整声明在 [NOTICE](NOTICE)（插件目录里也有一份，随插件分发）：

- 参考插件 [blockbench-bedrock-attachable](https://github.com/Dofes/blockbench-bedrock-attachable)（Dofes，Apache-2.0）：它的仓库只有 `LICENSE`，没有 `NOTICE`。本项目是独立实现，没有复制它的代码；参考的是一人称相机、画幅裁切、橙色视线线框的做法，以及这些数值：视线高度 1.62001 格 × 16、FOV 70、线框距离 12。
- Blockbench（GPL-3.0，宿主程序）：本项目不含 Blockbench 源码，只在运行时调用它的插件 API。`_dev/blockbench-5.2.4-src/` 是本地调试用的源码副本（已 gitignore），属于 GPL-3.0 代码，不要随插件分发；真要分发就按 GPL-3.0 来。
- Apache-2.0 和 GPL-3.0 不冲突：Apache-2.0 与 GPLv3 兼容，而且本插件是独立作品，不和 Blockbench 源码混在一起分发。

## 致谢

- 参考：[Dofes / blockbench-bedrock-attachable](https://github.com/Dofes/blockbench-bedrock-attachable)（一人称相机、画幅裁切、橙色视线线框）
- 相机参数：Minecraft 原版视线高度 1.62001 格、默认视野 70°，以及 Blockbench 原生附着物预设的相机高度 27.41

## 更新日志

### 1.1.0

相比 v1.0.0：

- 设置里新增水平 / 竖直偏移（默认 0，和宽 × 高一样并在一行）
- 视线高度默认值改为 27.41（Blockbench 附着物预设）；选「自定义」才显示高度输入框，25.92 选项改名「视线高度（25.92）」
- 宽、高输入框只在「裁切比例」选「自定义」时显示，并排在一行；「常用比例」改名「裁切比例」，「自定义」移到最后
- 「显示裁切框」「显示视线线框」移到对话框底部
- 视线线框在取景框中心加了一个十字，一人称视角下正对画面中心
- 界面文案和 README 重写，README 的下载链接改为指向最新 Release
