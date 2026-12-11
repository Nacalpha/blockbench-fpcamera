# 第一人称摄像机视角 (First Person Camera View)

Blockbench 插件 · 一键把预览相机定位到原版玩家视线原点，并按游戏窗口画幅裁切预览 · 需要 Blockbench 5.1+

![角度菜单](assets/angle_menu.png)
![一人称视角](assets/first_person_view.png)

画幅设置：

![画幅设置](assets/framing_dialog.png)

## 功能

- **角度菜单新增「一人称位置」**：预览面板菜单（⋮）→ 角度 → 一人称位置
- **相机位置**：`(0, 25.92, 0)`（原版玩家视线高度 1.62001 格 × 16），朝向 +Z，垂直视野 70°
- **裁切框**：使用 Blockbench 5.1+ 原生的 `aspect_ratio` 角度预设能力，把预览裁成游戏窗口画幅，并显示裁切边框
- **画幅设置**：角度子菜单最后一项可以设置画幅（16:9 / 16:10 / 21:9 / 4:3 / 自定义宽高），会记忆上次选择
- **「游戏画幅：关闭」**：保留相机位置，只关闭裁切框
- **自动退出裁切**：选择其他角度（初始角度、顶/底/南/北/东/西、等距等）时自动恢复完整视口
- **多语言**：界面文本支持简体中文 / 繁体中文 / 英文，跟随 Blockbench 语言设置

## 安装

任选一种：

1. **从文件加载**：下载 `plugins/first_person_camera/first_person_camera.js` → Blockbench `文件` → `插件` → `从文件加载插件`
2. **从 URL 加载**：`文件` → `插件` → `从 URL 加载插件`，填入本仓库中 js 文件的 raw 地址
3. **安装包**：把 `plugins/first_person_camera/` 整个文件夹放到 Blockbench 的插件目录（`--userData` 指定目录下的 `plugins/`）

> 插件 ID 必须与文件名一致：`first_person_camera.js` → `first_person_camera`。
> 如果手动下载单个 js 文件，请把同目录的 `icon.png` 一起复制过去（否则插件列表里的图标会加载失败，不影响功能）。
> 已在 Blockbench 5.2.4（Windows）上验证。

## 使用

1. 打开任意项目（所有格式都可使用；Bedrock 附着物、Java 物品/实体、自由模型都行）
2. 点击预览面板右上角的菜单按钮（⋮）→ `角度` → `一人称位置`
3. 相机跳到视线原点，视口按 16:9（默认）裁切并显示裁切框
4. 想改画幅：`角度` → `游戏画幅：1920 × 1080（16:9）`，选择常用比例或自定义宽高
5. 想退出裁切：选择 `初始角度` 等其他角度，或把画幅设置为「关闭」

## 说明与限制

- **本插件只移动相机，不移动模型。** 它用于检查模型在游戏相机视角下的样子（例如手持物品、附着物、实体头部）。
  如果模型没有摆在第一人称手持位置，画面里可能看不到模型——这是预期行为。
- 需要 **Blockbench 5.1 及以上**：裁切框依赖 5.1 引入的原生 `aspect_ratio` 角度预设与 `fixed_ratio` 画幅样式。
- 在 Blockbench 原生的 `Item 1st Person`（附着物一人称）动画模式下，Blockbench 会自己摆放模型并使用自己的相机预设；
  本插件的预设与它并存，二者可随时切换。注意原生预设的相机高度约为 27.41（取决于项目类型），与本插件的原版视线高度 25.92 略有不同。
- 与 Dofes 的「附着物预览（bedrock_attachable）」插件功能上不冲突，但两者都会修改第一人称画幅；同时使用时建议只启用其中一方的视角。
- 原生裁切模式下，Blockbench 的 CSS3D 参考图像 / 标注可能不会跟随裁切区域对齐，这是 5.x 原生的实现方式。

## 开发

```
fpcamera/
├─ plugins/
│  └─ first_person_camera/
│     ├─ first_person_camera.js   # 插件本体（单文件，无需构建）
│     ├─ about.md                 # 插件详情页（插件商店格式）
│     └─ icon.png                 # 插件图标
├─ assets/                        # README 截图
├─ _dev/                          # 本地验证脚本与参考插件（已 gitignore）
├─ LICENSE
├─ package.json
└─ README.md
```

- 修改 `first_person_camera.js` 后，在 Blockbench 里 `文件` → `插件` → `重新加载插件`（或 `Plugins.devReload()`）即可生效。
- `_dev/test/` 下有本次开发使用的 CDP 自动化验证脚本（启动隔离的 Blockbench 实例并检查相机、画幅、菜单、卸载/重载行为），不随插件发布。

## 许可

[Apache License 2.0](LICENSE)

## 致谢

- 灵感与参考实现：[Dofes / blockbench-bedrock-attachable](https://github.com/Dofes/blockbench-bedrock-attachable)（附着物预览插件的一人称相机与画幅裁切）
- 相机参数取自 Minecraft 原版玩家视线高度（1.62001 格）与默认视野（70°）
