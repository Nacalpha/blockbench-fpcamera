# 第一人称摄像机视角 (First Person Camera View)

一款 Blockbench 插件，把预览相机定位到一人称视线原点，按游戏窗口画幅裁切预览，可视化视野范围，方便一人称动画的制作和调整

版本需求： Blockbench 5.1+

## 下载

- 最新版本：[Releases](https://github.com/Nacalpha/blockbench-fpcamera/releases/latest)
- 当前版本 v1.0.0：[发布页](https://github.com/Nacalpha/blockbench-fpcamera/releases/tag/v1.0.0) · [直接下载 `first_person_camera.js`](https://github.com/Nacalpha/blockbench-fpcamera/releases/download/v1.0.0/first_person_camera.js)

![一人称视角](assets/first_person_view_2.png)
![角度菜单](assets/angle_menu.png)

适用场景：

- 预览模型在一人称摄像机的裁切效果
- 预览和编辑不绑定在一人称手臂上的Attachable动画
- 需要分不同摄像机进行一人称动画预览时

本插件只移动摄像机、提供预览效果，不修改模型实际的绑定关系。

## 功能

- **角度菜单新增「一人称位置」**：预览面板菜单（⋮）→ 角度 → 一人称位置
- **相机位置**：默认 `(0, 25.92, 0)`（原版玩家视线高度 1.62001 格 × 16），朝向 +Z，垂直视野默认 70°
- **裁切框**：使用 Blockbench 5.1+ 原生的 `aspect_ratio` 角度预设能力，把预览裁成游戏窗口画幅，并显示裁切边框
- **「一人称视角设置」**：角度子菜单最后一项，可设置
  - **画幅**：16:9 / 16:10 / 21:9 / 4:3 / 自定义宽高（「自定义」排在最后）；只有选「自定义」时才显示宽、高输入框，二者并排在同一行
  - **视线高度**：预设「默认 25.92」与「Blockbench 附着物预设 27.41」（与原生 `Item 1st Person` 相机高度一致）；只有选「自定义」时才显示高度输入框
  - **FOV**：可输入自定义值（默认 70）
  - **水平偏移 / 竖直偏移**：默认 0，微调相机在 X / Y 方向的偏移（16 = 1 格）；视线线框会一起移动
  - **显示裁切框**：关闭后保留相机位置，只去掉裁切
  - **显示视线线框**：在场景中画出橙色的一人称视野范围（下方向前 12 个单位（0.75 格）的 16:9 取景框 + 视线交叉点）
  - 「显示裁切框」「显示视线线框」两个勾选框放在对话框最后
- **自动退出裁切**：选择其他角度（初始角度、顶/底/南/北/东/西、等距等）时自动恢复完整视口
- **多语言**：界面文本支持简体中文 / 繁体中文 / 英文，跟随 Blockbench 语言设置

![一人称视角设置](assets/settings_dialog.png)
![视线线框](assets/view_frustum.png)

## 安装

任选一种：

1. **从文件加载（推荐）**：从 [Releases](https://github.com/Nacalpha/blockbench-fpcamera/releases/tag/v1.0.0) 下载 [`first_person_camera.js`](https://github.com/Nacalpha/blockbench-fpcamera/releases/download/v1.0.0/first_person_camera.js) → Blockbench `文件` → `插件` → `从文件加载插件`
2. **从 URL 加载**：`文件` → `插件` → `从 URL 加载插件`，填入本仓库中 js 文件的 raw 地址：
   ```
   https://raw.githubusercontent.com/Nacalpha/blockbench-fpcamera/main/plugins/first_person_camera/first_person_camera.js
   ```
3. **安装包**：把仓库中的 [`plugins/first_person_camera/`](https://github.com/Nacalpha/blockbench-fpcamera/tree/main/plugins/first_person_camera) 整个文件夹放到 Blockbench 的插件目录（`--userData` 指定目录下的 `plugins/`）

> 插件 ID 必须与文件名一致：`first_person_camera.js` → `first_person_camera`。
> Release 里目前只有 `first_person_camera.js`：如果想要插件列表里显示自定义图标，把仓库中的 [`icon.png`](https://github.com/Nacalpha/blockbench-fpcamera/blob/main/plugins/first_person_camera/icon.png) 下载到同一目录即可（缺失只影响图标，不影响功能）。
> 已在 Blockbench 5.2.4（Windows）上验证。

## 使用

1. 打开任意项目（所有格式都可使用；Bedrock 附着物、Java 物品/实体、自由模型都行）
2. 点击预览面板右上角的菜单按钮（⋮）→ `角度` → `一人称位置`
3. 相机跳到视线原点，视口按 16:9（默认）裁切并显示裁切框
4. 需要微调时：`角度` → `一人称视角设置`，设置画幅、视线高度、FOV、水平 / 竖直偏移，或勾选「显示视线线框」在倾斜视角下查看取景范围
5. 想退出裁切：选择 `初始角度` 等其他角度

> 偏移方向：水平偏移对应 Blockbench 的 X 轴（+X 方向），竖直偏移对应 Y 轴（向上为正）；相机始终朝 +Z 看。

## 说明与限制

- **本插件只移动相机，不移动模型。** 它用于检查模型在游戏相机视角下的样子（例如手持物品、附着物、实体头部）。
  如果模型没有摆在第一人称手持位置，画面里可能看不到模型——这是预期行为。
- 「显示视线线框」是 Blockbench 的 gizmo：它不会出现在截图/导出里（Blockbench 截图与导出时会自动隐藏 `Canvas.gizmos`），并且在地基岩附着物的 `Item 1st Person` 原生模式下不受影响。
- 需要 **Blockbench 5.1 及以上**：裁切框依赖 5.1 引入的原生 `aspect_ratio` 角度预设与 `fixed_ratio` 画幅样式。
- 在 Blockbench 原生的 `Item 1st Person`（附着物一人称）动画模式下，Blockbench 会自己摆放模型并使用自己的相机预设（视线高度约 27.41，取决于项目类型）。
  本插件的预设与它并存；如果需要与原生相机完全对齐，把「视线高度预设」切到 `附着物预设（27.41）` 即可。
- 与 Dofes 的「附着物预览（bedrock_attachable）」插件功能上不冲突，但两者都会修改第一人称画幅；同时使用时建议只启用其中一方的视角。
- 原生裁切模式下，Blockbench 的 CSS3D 参考图像 / 标注可能不会跟随裁切区域对齐，这是 5.x 原生的实现方式。

## 开发

```
fpcamera/
├─ plugins/
│  └─ first_person_camera/
│     ├─ first_person_camera.js   # 插件本体（单文件，无需构建）
│     ├─ about.md                 # 插件详情页（插件商店格式）
│     ├─ icon.png                 # 插件图标
│     ├─ LICENSE                  # 许可证副本（随插件目录分发）
│     └─ NOTICE                   # 第三方声明副本（随插件目录分发）
├─ assets/                        # README 截图
├─ _dev/                          # 本地验证脚本与参考插件（已 gitignore）
├─ LICENSE
├─ NOTICE
├─ package.json
└─ README.md
```

- 修改 `first_person_camera.js` 后，在 Blockbench 里 `文件` → `插件` → `重新加载插件`（或 `Plugins.devReload()`）即可生效。
- 发布到 [blockbench-plugins](https://github.com/JannisX11/blockbench-plugins) 时保持 `plugins/first_person_camera/` 目录结构不变：Blockbench 只会加载 js / about.md / icon.png，额外的 `LICENSE`、`NOTICE` 不会被加载，但会随目录一起分发，正好满足 Apache-2.0 的「随分发提供许可证副本」要求。
- `_dev/test/` 下有本次开发使用的 CDP 自动化验证脚本（启动隔离的 Blockbench 实例并检查相机、画幅、视线线框、菜单、卸载/重载行为），不随插件发布。

## 许可

本项目以 **[Apache License 2.0](LICENSE)** 发布（源码、`about.md`、图标与文档同一许可）。

简单说明（以 LICENSE 原文为准）：

- **允许**：商业使用、修改、再分发（包括闭源分发）、专利授权。
- **需要**：保留版权与许可声明（源码头部保留 `SPDX-License-Identifier: Apache-2.0` 与版权行）、随分发提供 LICENSE 副本、修改过的文件要注明已修改、若项目含 NOTICE 文件需一并保留。
- **不提供担保**，且不得借原作者或 Blockbench 的名义做背书（商标条款）。

### 第三方声明

完整声明见 [NOTICE](NOTICE)（插件目录内也有一份 [`plugins/first_person_camera/NOTICE`](plugins/first_person_camera/NOTICE)，随插件一起分发）：

- **参考插件 [blockbench-bedrock-attachable](https://github.com/Dofes/blockbench-bedrock-attachable)**（Dofes，Apache-2.0）：
  其仓库只有 `LICENSE`、没有 `NOTICE` 文件。本项目是**独立实现，没有复制其代码**，只参考了一人称相机、游戏画幅裁切、橙色视线线框的思路与以下参数：视线高度 1.62001 格 × 16、FOV 70、线框距离 12。
- **Blockbench**（GPL-3.0，宿主程序）：本项目不包含 Blockbench 源码，只在运行时调用其插件 API。
  `_dev/blockbench-5.2.4-src/`（本地调试用的源码副本，已被 `.gitignore` 排除）属于 GPL-3.0 代码，**不要**把它随插件一起分发；若确实需要分发，须遵守 GPL-3.0。
- **交付物中的 Apache-2.0 与 GPL-3.0 并不冲突**：Apache-2.0 与 GPLv3 兼容（Apache 代码可并入 GPLv3 项目），而本插件是独立作品，两者不会混合分发。

## 致谢

- 灵感与参考实现：[Dofes / blockbench-bedrock-attachable](https://github.com/Dofes/blockbench-bedrock-attachable)（一人称相机、画幅裁切与橙色视线线框）
- 相机参数取自 Minecraft 原版玩家视线高度（1.62001 格）、默认视野（70°），以及 Blockbench 原生附着物预设的相机高度（27.41）
